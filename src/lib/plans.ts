/** Planes de la membresía. Para cambiar el plan de un miembro: UPDATE `user` SET planId = 'emprendedor' WHERE email = '...'; */
export const PLANS = {
  gratis: { name: "Gratis", maxProjects: 1, dailyAiActions: 3 },
  emprendedor: { name: "Emprendedor", maxProjects: 5, dailyAiActions: 25 },
  pro: { name: "Pro", maxProjects: 25, dailyAiActions: 100 },
} as const;

export type PlanId = keyof typeof PLANS;

export function getPlan(planId: string | null | undefined) {
  return PLANS[(planId as PlanId) in PLANS ? (planId as PlanId) : "gratis"];
}

/** Medianoche de hoy en Jacksonville (America/New_York), como fecha UTC. */
export function startOfTodayJax(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const sinceMidnightMs = ((get("hour") * 60 + get("minute")) * 60 + get("second")) * 1000;
  return new Date(Math.floor(now.getTime() / 1000) * 1000 - sinceMidnightMs);
}
