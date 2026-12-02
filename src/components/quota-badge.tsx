export function QuotaBadge({ used, limit }: { used: number; limit: number }) {
  const left = Math.max(limit - used, 0);
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
        left === 0 ? "bg-coral/10 text-coral" : "bg-gold-soft text-navy"
      }`}
      title="Las acciones de IA se reinician cada día a medianoche (hora de Jacksonville)."
    >
      ⚡ {left} de {limit} acciones de IA hoy
    </span>
  );
}
