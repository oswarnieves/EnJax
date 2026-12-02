"use client";

import { deleteProject } from "@/app/actions";

export function DeleteProject({ projectId }: { projectId: string }) {
  return (
    <form
      action={deleteProject.bind(null, projectId)}
      onSubmit={(e) => {
        if (!window.confirm("¿Eliminar este proyecto y todo su plan? Esto no se puede deshacer.")) {
          e.preventDefault();
        }
      }}
      className="no-print text-center"
    >
      <button className="text-xs text-muted hover:text-coral">Eliminar este proyecto</button>
    </form>
  );
}
