"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, signUp } from "@/app/actions";
import { SubmitButton } from "./submit-button";

export function AuthForm({ mode }: { mode: "entrar" | "registro" }) {
  const isSignUp = mode === "registro";
  const [state, action] = useActionState(isSignUp ? signUp : signIn, undefined);
  const params = useSearchParams();
  const resetOk = params.get("reset") === "ok";

  if (state?.message) {
    return (
      <div className="rounded-xl bg-gold-soft p-5 text-center text-navy">
        <div className="text-3xl">📬</div>
        <p className="mt-2 font-semibold">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={params.get("next") ?? ""} />
      {isSignUp && (
        <div>
          <label className="label" htmlFor="full_name">
            Tu nombre
          </label>
          <input id="full_name" name="full_name" className="input" autoComplete="name" required />
        </div>
      )}
      <div>
        <label className="label" htmlFor="email">
          Correo electrónico
        </label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          minLength={8}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          required
        />
        {isSignUp ? (
          <p className="mt-1 text-xs text-muted">Mínimo 8 caracteres.</p>
        ) : (
          <Link href="/recuperar" className="mt-1.5 inline-block text-xs font-semibold text-navy hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        )}
      </div>

      {resetOk && !state?.error && (
        <p className="rounded-lg bg-gold-soft px-3 py-2 text-sm text-navy">
          Tu contraseña se cambió. Entra con la nueva.
        </p>
      )}
      {state?.error && <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{state.error}</p>}

      <SubmitButton pendingText={isSignUp ? "Creando tu cuenta…" : "Entrando…"}>
        {isSignUp ? "Crear mi cuenta gratis" : "Entrar"}
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        {isSignUp ? "¿Ya tienes cuenta? " : "¿Primera vez aquí? "}
        <Link href={isSignUp ? "/entrar" : "/registro"} className="font-semibold text-navy hover:underline">
          {isSignUp ? "Entra aquí" : "Crea tu cuenta gratis"}
        </Link>
      </p>
    </form>
  );
}
