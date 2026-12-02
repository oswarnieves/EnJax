import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Answers } from "./questions";

export type Project = {
  id: string;
  name: string;
  answers: Answers;
  created_at: string;
  updated_at: string;
};

export type ModuleRow = {
  id: string;
  kind: string;
  content: Record<string, unknown>;
  updated_at: string;
};

/** Usuario actual verificado (JWT validado). Redirige a /entrar si no hay sesión. */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/entrar");
  return { supabase, user: { id: claims.sub, email: (claims.email as string) ?? "" } };
}

export async function getOptionalUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ? { id: data.claims.sub, email: (data.claims.email as string) ?? "" } : null;
}

export async function getQuota() {
  const { supabase } = await requireUser();
  const { data } = await supabase.rpc("my_ai_quota").single<{
    used: number;
    daily_limit: number;
    plan_id: string;
  }>();
  return data ?? { used: 0, daily_limit: 3, plan_id: "gratis" };
}

export async function listProjects() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, answers, created_at, updated_at, modules(count)")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p) => ({
    ...(p as unknown as Project),
    moduleCount: (p.modules as unknown as { count: number }[])?.[0]?.count ?? 0,
  }));
}

export async function getProject(id: string) {
  const { supabase } = await requireUser();
  const { data: project } = await supabase
    .from("projects")
    .select("id, name, answers, created_at, updated_at")
    .eq("id", id)
    .maybeSingle<Project>();
  if (!project) return null;
  const { data: modules } = await supabase
    .from("modules")
    .select("id, kind, content, updated_at")
    .eq("project_id", id);
  return { project, modules: (modules ?? []) as ModuleRow[] };
}
