import Link from "next/link";
import { MODULES } from "@/lib/modules";

const PASOS = [
  { n: "1", t: "Cuéntanos tu idea", d: "Responde 12 preguntas sencillas sobre tu negocio, tus clientes y tus recursos." },
  { n: "2", t: "La IA arma tu plan", d: "Con un clic generas tu modelo de negocio, FODA, cliente ideal, plan de 90 días y pitch." },
  { n: "3", t: "Ajusta y ponlo en acción", d: "Pide cambios, imprime tu plan o guárdalo en PDF y llévalo al banco o a tu mentor." },
];

const PLANES = [
  { n: "Gratis", p: "$0", f: ["1 proyecto", "3 acciones de IA al día", "Las 5 herramientas"] },
  { n: "Emprendedor", p: "Pronto", f: ["5 proyectos", "25 acciones de IA al día", "Ficha destacada en el directorio"], d: true },
  { n: "Pro", p: "Pronto", f: ["25 proyectos", "100 acciones de IA al día", "Asesoría y herramientas avanzadas"] },
];

export default function Home() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
        <div className="absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-coral/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 sm:py-28">
          <p className="mb-4 inline-block rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-gold">
            Para emprendedores hispanos en Jacksonville
          </p>
          <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
            De la idea a un plan claro, <span className="text-gold">en español</span>.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">
            Mi Plan Jax te guía paso a paso para validar tu negocio, entender a tus clientes y saber exactamente
            qué hacer los próximos 90 días. Pensado para Jacksonville.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/registro" className="btn-gold px-7 py-3 text-base">
              Crear mi plan gratis
            </Link>
            <Link href="/entrar" className="btn border border-white/30 px-7 py-3 text-base text-white hover:bg-white/10">
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-3xl font-extrabold text-navy">Cómo funciona</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PASOS.map((p) => (
            <div key={p.n} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gold text-lg font-black text-navy">
                {p.n}
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy">{p.t}</h3>
              <p className="mt-2 text-muted">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-extrabold text-navy">5 herramientas en un solo lugar</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted">
            Cada herramienta usa lo que ya trabajaste en las otras, para que tu plan sea coherente de principio a fin.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => (
              <div key={m.kind} className="rounded-2xl border border-navy/10 bg-cream p-5">
                <div className="text-3xl">{m.emoji}</div>
                <h3 className="mt-3 font-bold text-navy">{m.title}</h3>
                <p className="mt-1 text-sm text-muted">{m.description}</p>
              </div>
            ))}
            <div className="rounded-2xl border border-dashed border-navy/20 p-5">
              <div className="text-3xl">📍</div>
              <h3 className="mt-3 font-bold text-navy">Recursos de Jacksonville</h3>
              <p className="mt-1 text-sm text-muted">
                Enlaces a los trámites del condado de Duval y a la asesoría gratuita del SBDC.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center text-3xl font-extrabold text-navy">Planes</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLANES.map((p) => (
            <div key={p.n} className={`card p-6 ${p.d ? "ring-2 ring-gold" : ""}`}>
              <h3 className="text-lg font-bold text-navy">{p.n}</h3>
              <p className="mt-1 text-3xl font-black text-navy">{p.p}</p>
              <ul className="mt-4 space-y-2 text-sm text-muted">
                {p.f.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/registro" className="btn-primary px-7 py-3 text-base">
            Empezar gratis
          </Link>
        </div>
      </section>
    </div>
  );
}
