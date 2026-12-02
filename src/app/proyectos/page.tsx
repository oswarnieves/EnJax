import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getQuota, listProjects, requireUser } from "@/lib/data";
import { MODULES } from "@/lib/modules";
import { QuotaBadge } from "@/components/quota-badge";

export const metadata: Metadata = { title: "Mis proyectos" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Suspense fallback={<p className="text-muted">Cargando tus proyectos…</p>}>
        <Projects />
      </Suspense>
    </div>
  );
}

async function Projects() {
  const user = await requireUser();
  const [projects, quota] = await Promise.all([listProjects(user), getQuota(user)]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-navy">Mis proyectos</h1>
          <p className="mt-1 text-muted">Cada proyecto es un negocio o idea con su propio plan.</p>
        </div>
        <div className="flex items-center gap-3">
          <QuotaBadge used={quota.used} limit={quota.daily_limit} />
          <Link href="/proyectos/nuevo" className="btn-gold">
            + Nuevo proyecto
          </Link>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="card mt-10 p-10 text-center">
          <div className="text-5xl">🌱</div>
          <h2 className="mt-4 text-xl font-bold text-navy">Empecemos con tu primera idea</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Responde unas preguntas sencillas y en minutos tendrás tu modelo de negocio, tu cliente ideal y un plan
            de 90 días.
          </p>
          <Link href="/proyectos/nuevo" className="btn-primary mt-6">
            Crear mi primer proyecto
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <Link key={p.id} href={`/proyectos/${p.id}`} className="card group p-6 transition hover:border-gold">
              <h2 className="text-lg font-bold text-navy group-hover:underline">{p.name}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{p.answers.descripcion}</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 rounded-full bg-navy/10">
                  <div
                    className="h-2 rounded-full bg-gold"
                    style={{ width: `${(p.moduleCount / MODULES.length) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-muted">
                  {p.moduleCount}/{MODULES.length} herramientas
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
