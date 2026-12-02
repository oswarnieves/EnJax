import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProject, requireUser } from "@/lib/data";
import { MODULES } from "@/lib/modules";
import { ModuleView } from "@/components/module-view";
import { PrintButton } from "@/components/print-button";

export default function Page({ params }: PageProps<"/proyectos/[id]/imprimir">) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 print:max-w-none print:p-0">
      <Suspense fallback={<p className="text-muted">Preparando tu plan…</p>}>
        <Printable params={params} />
      </Suspense>
    </div>
  );
}

async function Printable({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const result = await getProject(user, id);
  if (!result) notFound();
  const { project, modules } = result;
  const byKind = new Map(modules.map((m) => [m.kind, m]));
  const fecha = new Date().toLocaleDateString("es-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <article className="space-y-8">
      <div className="no-print flex items-center justify-between">
        <Link href={`/proyectos/${project.id}`} className="text-sm text-muted hover:text-navy">
          ← Volver al proyecto
        </Link>
        <PrintButton />
      </div>

      <header className="border-b-4 border-gold pb-6">
        <p className="text-sm font-semibold text-muted">Plan de negocio · Mi Plan Jax por En Jacksonville</p>
        <h1 className="mt-1 text-4xl font-black text-navy">{project.name}</h1>
        <p className="mt-2 text-muted">{project.answers.descripcion}</p>
        <p className="mt-2 text-xs text-muted">{fecha}</p>
      </header>

      {MODULES.filter((m) => byKind.has(m.kind)).map((m) => (
        <section key={m.kind} className="break-inside-avoid-page">
          <h2 className="mb-3 text-2xl font-extrabold text-navy">
            {m.emoji} {m.title}
          </h2>
          <ModuleView kind={m.kind} content={byKind.get(m.kind)!.content} />
        </section>
      ))}

      {modules.length === 0 && (
        <p className="card p-6 text-muted">Todavía no generaste ninguna herramienta para este proyecto.</p>
      )}
    </article>
  );
}
