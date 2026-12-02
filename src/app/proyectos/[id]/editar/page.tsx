import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProject, requireUser } from "@/lib/data";
import { updateProject } from "@/app/actions";
import { ProjectWizard } from "@/components/project-wizard";

export default function Page({ params }: PageProps<"/proyectos/[id]/editar">) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <Editor params={params} />
      </Suspense>
    </div>
  );
}

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const result = await getProject(user, id);
  if (!result) notFound();
  return (
    <ProjectWizard
      action={updateProject.bind(null, id)}
      initial={result.project.answers}
      submitLabel="Guardar cambios"
    />
  );
}
