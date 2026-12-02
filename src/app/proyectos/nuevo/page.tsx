import type { Metadata } from "next";
import { ProjectWizard } from "@/components/project-wizard";
import { createProject } from "@/app/actions";

export const metadata: Metadata = { title: "Nuevo proyecto" };

export default function Page() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <ProjectWizard action={createProject} />
    </div>
  );
}
