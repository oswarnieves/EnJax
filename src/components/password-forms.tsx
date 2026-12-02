"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { requestPasswordReset, resetPassword } from "@/app/actions";
import { SubmitButton } from "./submit-button";

export function RequestResetForm() {
  const [state, action] = useActionState(requestPasswordReset, undefined);
  if (state?.message) {
    return <p className="rounded-xl bg-gold-soft p-5 text-center font-semibold text-navy">📬 {state.message}</p>;
  }
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">
          Correo electrónico
        </label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
      </div>
      {state?.error && <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{state.error}</p>}
      <SubmitButton pendingText="Enviando…">Enviarme el enlace</SubmitButton>
      <p className="text-center text-sm">
        <Link href="/entrar" className="font-semibold text-navy hover:underline">
          Volver a entrar
        </Link>
      </p>
    </form>
  );
}

export function ResetForm() {
  const [state, action] = useActionState(resetPassword, undefined);
  const params = useSearchParams();
  const token = params.get("token");

  if (!token || params.get("error")) {
    return (
      <div className="space-y-4 text-center">
        <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">
          El enlace no es válido o ya venció.
        </p>
        <Link href="/recuperar" className="btn-primary">
          Pedir un enlace nuevo
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <label className="label" htmlFor="password">
          Nueva contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={8}
          className="input"
          autoComplete="new-password"
          required
        />
        <p className="mt-1 text-xs text-muted">Mínimo 8 caracteres.</p>
      </div>
      {state?.error && <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{state.error}</p>}
      <SubmitButton pendingText="Guardando…">Guardar nueva contraseña</SubmitButton>
    </form>
  );
}
