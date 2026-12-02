/* eslint-disable @typescript-eslint/no-explicit-any */
// Muestra el resultado de cada herramienta. Los datos vienen de la IA, así que todo se lee con cuidado.

const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
const txt = (v: unknown) => (typeof v === "string" ? v : "");

function Bullets({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-1.5 text-[15px] ${className}`}>
      {items.map((i, k) => (
        <li key={k} className="flex gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}

function Box({ title, children, tone = "bg-cream" }: { title: string; children: React.ReactNode; tone?: string }) {
  return (
    <div className={`rounded-xl p-4 ${tone}`}>
      <h4 className="mb-2 text-xs font-bold tracking-wide text-navy/70 uppercase">{title}</h4>
      {children}
    </div>
  );
}

export function ModuleView({ kind, content }: { kind: string; content: Record<string, any> }) {
  switch (kind) {
    case "lean_canvas":
      return (
        <div className="grid gap-3 md:grid-cols-3">
          <Box title="Problema">
            <Bullets items={arr(content.problema)} />
          </Box>
          <Box title="Propuesta de valor" tone="bg-gold-soft">
            <p className="font-semibold text-navy">{txt(content.propuesta_valor)}</p>
          </Box>
          <Box title="Segmentos de clientes">
            <Bullets items={arr(content.segmentos)} />
          </Box>
          <Box title="Solución">
            <Bullets items={arr(content.solucion)} />
          </Box>
          <Box title="Canales">
            <Bullets items={arr(content.canales)} />
          </Box>
          <Box title="Ventaja difícil de copiar">
            <p>{txt(content.ventaja)}</p>
          </Box>
          <Box title="Costos">
            <Bullets items={arr(content.costos)} />
          </Box>
          <Box title="Ingresos">
            <Bullets items={arr(content.ingresos)} />
          </Box>
          <Box title="Métricas clave">
            <Bullets items={arr(content.metricas)} />
          </Box>
        </div>
      );

    case "dafo":
      return (
        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <Box title="💪 Fortalezas" tone="bg-emerald-50">
              <Bullets items={arr(content.fortalezas)} />
            </Box>
            <Box title="🚀 Oportunidades" tone="bg-sky-50">
              <Bullets items={arr(content.oportunidades)} />
            </Box>
            <Box title="⚠️ Debilidades" tone="bg-amber-50">
              <Bullets items={arr(content.debilidades)} />
            </Box>
            <Box title="🌩️ Amenazas" tone="bg-rose-50">
              <Bullets items={arr(content.amenazas)} />
            </Box>
          </div>
          <Box title="Estrategias" tone="bg-gold-soft">
            <Bullets items={arr(content.estrategias)} />
          </Box>
        </div>
      );

    case "cliente_ideal": {
      const datos = Array.isArray(content.datos) ? content.datos : [];
      return (
        <div className="space-y-3">
          <div className="rounded-xl bg-navy p-5 text-white">
            <p className="text-xl font-extrabold text-gold">{txt(content.nombre)}</p>
            <p className="mt-2 text-white/85">{txt(content.perfil)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {datos.map((d: any, k: number) => (
                <span key={k} className="rounded-full bg-white/10 px-3 py-1 text-sm">
                  <b>{txt(d?.etiqueta)}:</b> {txt(d?.valor)}
                </span>
              ))}
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Box title="Lo que le duele">
              <Bullets items={arr(content.dolores)} />
            </Box>
            <Box title="Lo que desea">
              <Bullets items={arr(content.deseos)} />
            </Box>
            <Box title="Dónde encontrarlo en Jax">
              <Bullets items={arr(content.donde_encontrarlo)} />
            </Box>
            <Box title="Por qué dudaría">
              <Bullets items={arr(content.objeciones)} />
            </Box>
          </div>
          <Box title="Mensaje que conecta" tone="bg-gold-soft">
            <p className="text-lg font-semibold text-navy">“{txt(content.mensaje)}”</p>
          </Box>
        </div>
      );
    }

    case "plan_90_dias": {
      const meses = Array.isArray(content.meses) ? content.meses : [];
      return (
        <div className="space-y-3">
          <p className="rounded-xl bg-gold-soft p-4 font-semibold text-navy">🎯 {txt(content.enfoque)}</p>
          <div className="grid gap-3 lg:grid-cols-3">
            {meses.map((m: any, k: number) => (
              <div key={k} className="rounded-xl border border-navy/10 p-4">
                <h4 className="font-extrabold text-navy">{txt(m?.titulo)}</h4>
                <p className="mt-1 text-sm text-muted">{txt(m?.objetivo)}</p>
                <ol className="mt-3 space-y-2 text-[15px]">
                  {arr(m?.tareas).map((t, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded border border-navy/25 text-[10px] text-muted">
                        {i + 1}
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 rounded-lg bg-cream p-2 text-sm">
                  <b>Meta:</b> {txt(m?.meta)}
                </p>
              </div>
            ))}
          </div>
          <Box title="Riesgos a vigilar">
            <Bullets items={arr(content.riesgos)} />
          </Box>
        </div>
      );
    }

    case "pitch": {
      const preguntas = Array.isArray(content.preguntas) ? content.preguntas : [];
      return (
        <div className="space-y-3">
          <p className="rounded-xl bg-navy p-5 text-xl font-extrabold text-gold">“{txt(content.una_frase)}”</p>
          <Box title="Pitch de 30 segundos">
            <p className="whitespace-pre-line">{txt(content.pitch_30s)}</p>
          </Box>
          <Box title="Pitch de 2 minutos">
            <p className="whitespace-pre-line">{txt(content.pitch_2min)}</p>
          </Box>
          <Box title="Preguntas difíciles">
            <div className="space-y-3">
              {preguntas.map((q: any, k: number) => (
                <div key={k}>
                  <p className="font-semibold text-navy">{txt(q?.pregunta)}</p>
                  <p className="text-[15px]">{txt(q?.respuesta)}</p>
                </div>
              ))}
            </div>
          </Box>
        </div>
      );
    }

    default:
      return <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(content, null, 2)}</pre>;
  }
}
