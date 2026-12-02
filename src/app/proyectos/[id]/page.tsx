import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProject, getQuota, requireUser } from "@/lib/data";
import { MODULES } from "@/lib/modules";
import { ALL_QUESTIONS } from "@/lib/questions";
import { ModuleView } from "@/components/module-view";
import { ModuleActions } from "@/components/module-card";
import { QuotaBadge } from "@/components/quota-badge";
import { LocalResources } from "@/components/local-resources";
import { DeleteProject } from "@/components/delete-project";

export default function Page({ params }: PageProps<"/proyectos/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Suspense fallback={<p className="text-muted">Cargando tu proyecto…</p>}>
        <ProjectView params={params} />
      </Suspense>
    </div>
  );
}

async function ProjectView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const [result, quota] = await Promise.all([getProject(user, id), getQuota(user)]);
  if (!result) notFound();
  const { project, modules } = result;
  const byKind = new Map(modules.map((m) => [m.kind, m]));
  const quotaLeft = quota.daily_limit - quota.used;
  const done = modules.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/proyectos" className="text-sm text-muted hover:text-navy">
            ← Mis proyectos
          </Link>
          <h1 className="mt-1 text-3xl font-extrabold text-navy sm:text-4xl">{project.name}</h1>
          <p className="mt-2 max-w-2xl text-muted">{project.answers.descripcion}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <QuotaBadge used={quota.used} limit={quota.daily_limit} />
          <Link href={`/proyectos/${project.id}/imprimir`} className="btn-ghost">
            🖨️ Imprimir / PDF
          </Link>
        </div>
      </div>

      <div className="card flex flex-wrap items-center gap-4 p-5">
        <div className="flex-1">
          <p className="text-sm font-semibold text-navy">
            Tu plan va {done} de {MODULES.length} herramientas
          </p>
          <div className="mt-2 h-2.5 rounded-full bg-navy/10">
            <div className="h-2.5 rounded-full bg-gold transition-all" style={{ width: `${(done / MODULES.length) * 100}%` }} />
          </div>
        </div>
        {done === 0 && (
          <p className="text-sm text-muted">Empieza por el modelo de negocio: las demás herramientas lo usan.</p>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          {MODULES.map((m) => {
            const row = byKind.get(m.kind);
            return (
              <section key={m.kind} id={m.kind} className="card p-6">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-navy">
                      {m.emoji} {m.title}
                    </h2>
                    <p className="mt-1 text-sm text-muted">{m.description}</p>
                  </div>
                  {row && <ModuleActions projectId={project.id} module={m} hasContent quotaLeft={quotaLeft} />}
                </div>
                {row ? (
                  <ModuleView kind={m.kind} content={row.content} />
                ) : (
                  <ModuleActions projectId={project.id} module={m} hasContent={false} quotaLeft={quotaLeft} />
                )}
              </section>
            );
          })}
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy">Tus respuestas</h2>
              <Link href={`/proyectos/${project.id}/editar`} className="text-sm font-semibold text-navy hover:underline">
                Editar
              </Link>
            </div>
            <dl className="mt-3 space-y-3 text-sm">
              {ALL_QUESTIONS.filter((q) => project.answers[q.id] && q.id !== "nombre").map((q) => (
                <div key={q.id}>
                  <dt className="font-semibold text-navy/80">{q.label}</dt>
                  <dd className="text-muted">{project.answers[q.id]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-muted">
              Si cambias tus respuestas, genera de nuevo las herramientas para actualizarlas.
            </p>
          </section>

          <LocalResources />

          <DeleteProject projectId={project.id} />
        </aside>
      </div>
    </div>
  );
}
