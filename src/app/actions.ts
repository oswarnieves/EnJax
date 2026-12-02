"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { and, count, eq, sql } from "drizzle-orm";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { db } from "@/db/pool";
import { aiUsage, modules, projects, user as userTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getQuota, requireUser } from "@/lib/data";
import { getPlan } from "@/lib/plans";
import { ALL_QUESTIONS, type Answers } from "@/lib/questions";
import { getModule } from "@/lib/modules";
import { generateModule, summarizeModules } from "@/lib/ai";

export type FormState = { error?: string; message?: string } | undefined;

function safeNext(value: FormDataEntryValue | null) {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/proyectos";
}

function errorCode(e: unknown) {
  return e instanceof APIError ? ((e.body as { code?: string } | undefined)?.code ?? "") : "";
}

// ───────────── Autenticación ─────────────

const email = z.email("Escribe un correo válido.");
const password = z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(128);

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ email, password }).safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    await auth.api.signInEmail({
      body: { ...parsed.data, callbackURL: "/proyectos" },
      headers: await headers(),
    });
  } catch (e) {
    const code = errorCode(e);
    if (code === "EMAIL_NOT_VERIFIED") {
      return { error: "Confirma tu correo primero. Te acabamos de enviar el enlace otra vez." };
    }
    if (e instanceof APIError && e.status === "TOO_MANY_REQUESTS") {
      return { error: "Demasiados intentos. Espera un minuto e inténtalo de nuevo." };
    }
    return { error: "Correo o contraseña incorrectos." };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z
    .object({ email, password, name: z.string().trim().min(2, "Escribe tu nombre.").max(80) })
    .safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      name: formData.get("full_name"),
    });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    await auth.api.signUpEmail({
      body: { ...parsed.data, callbackURL: "/proyectos/nuevo" },
      headers: await headers(),
    });
  } catch (e) {
    if (errorCode(e).startsWith("USER_ALREADY_EXISTS")) {
      return { error: "Ya existe una cuenta con ese correo. Entra con tu contraseña." };
    }
    console.error("Error al registrar", e);
    return { error: "No pudimos crear tu cuenta. Inténtalo de nuevo en unos minutos." };
  }
  return { message: "¡Listo! Revisa tu correo y haz clic en el enlace para confirmar tu cuenta." };
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  try {
    await auth.api.requestPasswordReset({
      body: { email: parsed.data, redirectTo: "/restablecer" },
      headers: await headers(),
    });
  } catch (e) {
    console.error("Error al pedir restablecer contraseña", e);
  }
  // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados.
  return { message: "Si ese correo tiene cuenta, te enviamos un enlace para crear una nueva contraseña." };
}

export async function resetPassword(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ token: z.string().min(10), newPassword: password }).safeParse({
    token: formData.get("token"),
    newPassword: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues.find((i) => i.path[0] === "newPassword")?.message ?? "Enlace no válido." };
  }
  try {
    await auth.api.resetPassword({ body: parsed.data, headers: await headers() });
  } catch {
    return { error: "El enlace no es válido o ya venció. Pide uno nuevo." };
  }
  redirect("/entrar?reset=ok");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}

// ───────────── Proyectos ─────────────

function readAnswers(formData: FormData): Answers | { error: string } {
  const answers: Answers = {};
  for (const q of ALL_QUESTIONS) {
    const value = String(formData.get(q.id) ?? "").trim().slice(0, 1500);
    if (q.required && !value) return { error: `Falta responder: “${q.label}”.` };
    if (q.options && value && !q.options.includes(value)) return { error: `Opción no válida en “${q.label}”.` };
    if (value) answers[q.id] = value;
  }
  return answers;
}

export async function createProject(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const answers = readAnswers(formData);
  if ("error" in answers) return { error: answers.error as string };

  const id = crypto.randomUUID();
  const limit = getPlan(user.planId).maxProjects;

  const created = await db.transaction(async (tx) => {
    // Bloquea la fila del usuario para que dos envíos a la vez no se salten el límite.
    await tx.execute(sql`SELECT id FROM ${userTable} WHERE id = ${user.id} FOR UPDATE`);
    const [{ n }] = await tx.select({ n: count() }).from(projects).where(eq(projects.userId, user.id));
    if (n >= limit) return false;
    await tx.insert(projects).values({ id, userId: user.id, name: answers.nombre.slice(0, 120), answers });
    return true;
  });

  if (!created) {
    return { error: "Llegaste al límite de proyectos de tu plan. Mejora tu plan para crear más." };
  }
  revalidatePath("/proyectos");
  redirect(`/proyectos/${id}`);
}

export async function updateProject(projectId: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const answers = readAnswers(formData);
  if ("error" in answers) return { error: answers.error as string };
  await db
    .update(projects)
    .set({ name: answers.nombre.slice(0, 120), answers })
    .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)));
  revalidatePath(`/proyectos/${projectId}`);
  redirect(`/proyectos/${projectId}`);
}

export async function deleteProject(projectId: string) {
  const user = await requireUser();
  await db.delete(projects).where(and(eq(projects.id, projectId), eq(projects.userId, user.id)));
  revalidatePath("/proyectos");
  redirect("/proyectos");
}

// ───────────── Generación con IA ─────────────

export type GenerateResult = { ok: true } | { ok: false; error: string };

export async function generate(projectId: string, kind: string, adjustment?: string): Promise<GenerateResult> {
  const mod = getModule(kind);
  if (!mod) return { ok: false, error: "Herramienta no encontrada." };

  const user = await requireUser();

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)))
    .limit(1);
  if (!project) return { ok: false, error: "Proyecto no encontrado." };

  const quota = await getQuota(user);
  if (quota.used >= quota.daily_limit) {
    return {
      ok: false,
      error: `Usaste tus ${quota.daily_limit} acciones de IA de hoy. Vuelve mañana o mejora tu plan.`,
    };
  }

  const existing = await db
    .select({ kind: modules.kind, content: modules.content })
    .from(modules)
    .where(eq(modules.projectId, projectId));

  let content: Record<string, unknown>;
  try {
    content = await generateModule({
      module: mod,
      projectName: project.name,
      answers: project.answers,
      context: summarizeModules(existing, kind) || undefined,
      adjustment: adjustment?.slice(0, 500),
    });
  } catch (e) {
    console.error("Error de IA", e);
    return { ok: false, error: "La IA no respondió a tiempo. Inténtalo de nuevo (no se contó en tu límite)." };
  }

  // Solo se cuenta en el límite diario cuando la IA respondió bien.
  await db.insert(aiUsage).values({ userId: user.id, projectId, kind });

  await db
    .insert(modules)
    .values({ id: crypto.randomUUID(), projectId, userId: user.id, kind, content })
    .onDuplicateKeyUpdate({ set: { content, updatedAt: new Date() } });

  await db.update(projects).set({ updatedAt: new Date() }).where(eq(projects.id, projectId));
  refresh();
  return { ok: true };
}
