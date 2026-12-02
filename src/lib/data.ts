import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db/pool";
import { aiUsage, modules, projects } from "@/db/schema";
import { auth } from "./auth";
import { getPlan, startOfTodayJax } from "./plans";
import type { Answers } from "./questions";

export type Project = {
  id: string;
  name: string;
  answers: Answers;
  createdAt: Date;
  updatedAt: Date;
};

export type ModuleRow = {
  id: string;
  kind: string;
  content: Record<string, unknown>;
  updatedAt: Date;
};

export type SessionUser = { id: string; email: string; name: string; planId: string };

export async function getOptionalUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const u = session.user as typeof session.user & { planId?: string | null };
  return { id: u.id, email: u.email, name: u.name, planId: u.planId ?? "gratis" };
}

/** Usuario con sesión válida. Redirige a /entrar si no la hay. */
export async function requireUser() {
  const user = await getOptionalUser();
  if (!user) redirect("/entrar");
  return user;
}

export async function getQuota(user: SessionUser) {
  const plan = getPlan(user.planId);
  const [row] = await db
    .select({ used: count() })
    .from(aiUsage)
    .where(and(eq(aiUsage.userId, user.id), gte(aiUsage.createdAt, startOfTodayJax())));
  return { used: row?.used ?? 0, daily_limit: plan.dailyAiActions, plan_id: user.planId };
}

export async function listProjects(user: SessionUser) {
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(desc(projects.updatedAt));

  const counts = await db
    .select({ projectId: modules.projectId, n: count() })
    .from(modules)
    .where(eq(modules.userId, user.id))
    .groupBy(modules.projectId);
  const byProject = new Map(counts.map((c) => [c.projectId, c.n]));

  return rows.map((p) => ({ ...(p as Project), moduleCount: byProject.get(p.id) ?? 0 }));
}

/** Proyecto del usuario (o null si no existe o es de otra persona). */
export async function getProject(user: SessionUser, id: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
    .limit(1);
  if (!project) return null;
  const mods = await db
    .select({ id: modules.id, kind: modules.kind, content: modules.content, updatedAt: modules.updatedAt })
    .from(modules)
    .where(and(eq(modules.projectId, id), eq(modules.userId, user.id)));
  return { project: project as Project, modules: mods as ModuleRow[] };
}
