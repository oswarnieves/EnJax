import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/components/password-forms";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold text-navy">Crea tu nueva contraseña</h1>
        <p className="mt-1 mb-6 text-muted">Después podrás entrar con ella.</p>
        <Suspense>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  );
}
