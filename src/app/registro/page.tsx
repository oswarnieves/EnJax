import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold text-navy">Crea tu plan gratis</h1>
        <p className="mt-1 mb-6 text-muted">Sin tarjeta de crédito. En 10 minutos tienes tu primer plan.</p>
        <Suspense>
          <AuthForm mode="registro" />
        </Suspense>
      </div>
    </div>
  );
}
