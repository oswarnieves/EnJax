"use client";

import { useActionState, useRef, useState } from "react";
import { STEPS, type Answers } from "@/lib/questions";
import type { FormState } from "@/app/actions";
import { SubmitButton } from "./submit-button";

export function ProjectWizard({
  action,
  initial = {},
  submitLabel = "Crear mi proyecto",
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial?: Answers;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const last = step === STEPS.length - 1;

  function next() {
    const form = formRef.current;
    if (!form) return;
    for (const q of STEPS[step].questions) {
      const el = form.elements.namedItem(q.id) as HTMLInputElement | null;
      if (q.required && !el?.value.trim()) {
        setStepError(`Responde: “${q.label}”.`);
        el?.focus();
        return;
      }
    }
    setStepError(null);
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <form ref={formRef} action={formAction} className="card p-6 sm:p-8">
      <div className="mb-6 flex gap-2">
        {STEPS.map((s, i) => (
          <div key={s.title} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? "bg-gold" : "bg-navy/10"}`} />
            <p className={`mt-2 text-xs font-semibold ${i === step ? "text-navy" : "text-muted"}`}>
              {i + 1}. {s.title}
            </p>
          </div>
        ))}
      </div>

      {STEPS.map((s, i) => (
        // Todos los pasos quedan montados para que el formulario envíe todas las respuestas.
        <fieldset key={s.title} hidden={i !== step} className="space-y-5">
          <legend className="mb-5">
            <span className="block text-2xl font-extrabold text-navy">{s.title}</span>
            <span className="mt-1 block text-muted">{s.intro}</span>
          </legend>
          {s.questions.map((q) => (
            <div key={q.id}>
              <label className="label" htmlFor={q.id}>
                {q.label} {!q.required && <span className="font-normal text-muted">(opcional)</span>}
              </label>
              {q.type === "select" ? (
                <select id={q.id} name={q.id} className="input" defaultValue={initial[q.id] ?? ""}>
                  <option value="" disabled>
                    Elige una opción
                  </option>
                  {q.options!.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : q.type === "textarea" ? (
                <textarea
                  id={q.id}
                  name={q.id}
                  rows={3}
                  maxLength={1500}
                  className="input resize-y"
                  placeholder={q.placeholder}
                  defaultValue={initial[q.id]}
                />
              ) : (
                <input
                  id={q.id}
                  name={q.id}
                  maxLength={120}
                  className="input"
                  placeholder={q.placeholder}
                  defaultValue={initial[q.id]}
                />
              )}
            </div>
          ))}
        </fieldset>
      ))}

      {(stepError || state?.error) && (
        <p className="mt-5 rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{stepError ?? state?.error}</p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          className="btn-ghost"
          onClick={() => setStep((s) => s - 1)}
          style={{ visibility: step === 0 ? "hidden" : "visible" }}
        >
          ← Atrás
        </button>
        {last ? (
          <SubmitButton pendingText="Guardando…" className="btn-gold px-7">
            {submitLabel}
          </SubmitButton>
        ) : (
          <button type="button" className="btn-primary px-7" onClick={next}>
            Siguiente →
          </button>
        )}
      </div>
    </form>
  );
}
