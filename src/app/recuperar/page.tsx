import type { Metadata } from "next";
import { RequestResetForm } from "@/components/password-forms";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold text-navy">¿Olvidaste tu contraseña?</h1>
        <p className="mt-1 mb-6 text-muted">Escribe tu correo y te enviamos un enlace para crear una nueva.</p>
        <RequestResetForm />
      </div>
    </div>
  );
}
