"use client";

import { useState, useTransition } from "react";
import { generate } from "@/app/actions";
import type { ModuleDef } from "@/lib/modules";

/** Botones para generar, regenerar o ajustar una herramienta. */
export function ModuleActions({
  projectId,
  module,
  hasContent,
  quotaLeft,
}: {
  projectId: string;
  module: Pick<ModuleDef, "kind" | "title">;
  hasContent: boolean;
  quotaLeft: number;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showAdjust, setShowAdjust] = useState(false);
  const [adjustment, setAdjustment] = useState("");

  function run(extra?: string) {
    setError(null);
    startTransition(async () => {
      const res = await generate(projectId, module.kind, extra);
      if (!res.ok) setError(res.error);
      else {
        setShowAdjust(false);
        setAdjustment("");
      }
    });
  }

  const noQuota = quotaLeft <= 0;

  return (
    <div className="no-print">
      {pending ? (
        <div className="flex items-center gap-3 rounded-xl bg-gold-soft px-4 py-3 text-sm font-semibold text-navy">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-navy border-t-transparent" />
          Creando tu {module.title.toLowerCase()}… puede tardar hasta un minuto.
        </div>
      ) : hasContent ? (
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost text-xs" onClick={() => setShowAdjust((v) => !v)} disabled={noQuota}>
            ✏️ Pedir un ajuste
          </button>
          <button className="btn-ghost text-xs" onClick={() => run()} disabled={noQuota}>
            🔄 Generar de nuevo
          </button>
        </div>
      ) : (
        <button className="btn-gold" onClick={() => run()} disabled={noQuota}>
          ✨ Generar {module.title.toLowerCase()}
        </button>
      )}

      {showAdjust && !pending && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            className="input"
            value={adjustment}
            maxLength={500}
            onChange={(e) => setAdjustment(e.target.value)}
            placeholder="Ej.: Enfócalo en clientes de negocios, no en familias."
          />
          <button className="btn-primary shrink-0" disabled={!adjustment.trim()} onClick={() => run(adjustment)}>
            Aplicar
          </button>
        </div>
      )}

      {noQuota && !pending && (
        <p className="mt-2 text-xs text-muted">Ya usaste tus acciones de IA de hoy. Vuelve mañana.</p>
      )}
      {error && <p className="mt-2 rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}
    </div>
  );
}
