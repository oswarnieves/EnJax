"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/data";
import { ALL_QUESTIONS, type Answers } from "@/lib/questions";
import { getModule } from "@/lib/modules";
import { generateModule, summarizeModules } from "@/lib/ai";

export type FormState = { error?: string; message?: string } | undefined;

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

function safeNext(value: FormDataEntryValue | null) {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/proyectos";
}

// ───────────── Autenticación ─────────────

const credentials = z.object({
  email: z.email("Escribe un correo válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      error:
        error.code === "email_not_confirmed"
          ? "Confirma tu correo primero: te enviamos un enlace al registrarte."
          : "Correo o contraseña incorrectos.",
    };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentials
    .extend({ full_name: z.string().trim().min(2, "Escribe tu nombre.").max(80) })
    .safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      full_name: formData.get("full_name"),
    });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name },
      emailRedirectTo: `${await siteUrl()}/auth/confirm?next=/proyectos/nuevo`,
    },
  });
  if (error) {
    return {
      error:
        error.code === "user_already_exists"
          ? "Ya existe una cuenta con ese correo. Entra con tu contraseña."
          : "No pudimos crear tu cuenta. Inténtalo de nuevo en unos minutos.",
    };
  }
  if (data.session) redirect("/proyectos/nuevo");
  return { message: "¡Listo! Revisa tu correo y haz clic en el enlace para confirmar tu cuenta." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ───────────── Proyectos ─────────────

export async function createProject(_: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireUser();

  const answers: Answers = {};
  for (const q of ALL_QUESTIONS) {
    const value = String(formData.get(q.id) ?? "").trim().slice(0, 1500);
    if (q.required && !value) return { error: `Falta responder: “${q.label}”.` };
    if (q.options && value && !q.options.includes(value)) return { error: `Opción no válida en “${q.label}”.` };
    if (value) answers[q.id] = value;
  }

  const { data, error } = await supabase
    .from("projects")
    .insert({ name: answers.nombre.slice(0, 120), answers })
    .select("id")
    .single();

  if (error) {
    if (error.message.includes("LIMITE_PROYECTOS")) {
      return { error: "Llegaste al límite de proyectos de tu plan. Mejora tu plan para crear más." };
    }
    return { error: "No pudimos guardar tu proyecto. Inténtalo de nuevo." };
  }
  revalidatePath("/proyectos");
  redirect(`/proyectos/${data.id}`);
}

export async function updateProject(projectId: string, _: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireUser();
  const answers: Answers = {};
  for (const q of ALL_QUESTIONS) {
    const value = String(formData.get(q.id) ?? "").trim().slice(0, 1500);
    if (q.required && !value) return { error: `Falta responder: “${q.label}”.` };
    if (value) answers[q.id] = value;
  }
  const { error } = await supabase
    .from("projects")
    .update({ name: answers.nombre.slice(0, 120), answers })
    .eq("id", projectId);
  if (error) return { error: "No pudimos guardar los cambios." };
  revalidatePath(`/proyectos/${projectId}`);
  redirect(`/proyectos/${projectId}`);
}

export async function deleteProject(projectId: string) {
  const { supabase } = await requireUser();
  await supabase.from("projects").delete().eq("id", projectId);
  revalidatePath("/proyectos");
  redirect("/proyectos");
}

// ───────────── Generación con IA ─────────────

export type GenerateResult = { ok: true } | { ok: false; error: string };

export async function generate(projectId: string, kind: string, adjustment?: string): Promise<GenerateResult> {
  const mod = getModule(kind);
  if (!mod) return { ok: false, error: "Herramienta no encontrada." };

  const { supabase, user } = await requireUser();

  const { data: project } = await supabase
    .from("projects")
    .select("id, name, answers")
    .eq("id", projectId)
    .maybeSingle<{ id: string; name: string; answers: Answers }>();
  if (!project) return { ok: false, error: "Proyecto no encontrado." };

  const { data: quota } = await supabase
    .rpc("my_ai_quota")
    .single<{ used: number; daily_limit: number }>();
  if (quota && quota.used >= quota.daily_limit) {
    return {
      ok: false,
      error: `Usaste tus ${quota.daily_limit} acciones de IA de hoy. Vuelve mañana o mejora tu plan.`,
    };
  }

  const { data: existing } = await supabase
    .from("modules")
    .select("kind, content")
    .eq("project_id", projectId);

  let content: Record<string, unknown>;
  try {
    content = await generateModule({
      module: mod,
      projectName: project.name,
      answers: project.answers,
      context: summarizeModules(existing ?? [], kind) || undefined,
      adjustment: adjustment?.slice(0, 500),
    });
  } catch (e) {
    console.error("Error de IA", e);
    return { ok: false, error: "La IA no respondió a tiempo. Inténtalo de nuevo (no se contó en tu límite)." };
  }

  // Solo se cuenta en el límite diario cuando la IA respondió bien.
  await supabase.from("ai_usage").insert({ user_id: user.id, project_id: projectId, kind });

  const { error } = await supabase
    .from("modules")
    .upsert(
      { project_id: projectId, user_id: user.id, kind, content },
      { onConflict: "project_id,kind" },
    );
  if (error) return { ok: false, error: "No pudimos guardar el resultado." };

  await supabase.from("projects").update({ updated_at: new Date().toISOString() }).eq("id", projectId);
  refresh();
  return { ok: true };
}
