const RECURSOS = [
  {
    t: "Registra tu empresa (LLC o nombre ficticio)",
    d: "En Sunbiz, el portal de la División de Corporaciones de Florida.",
    href: "https://dos.fl.gov/sunbiz/",
  },
  {
    t: "Local Business Tax Receipt de Duval",
    d: "Todo negocio que opera en Jacksonville/Duval necesita este recibo del Tax Collector.",
    href: "https://taxcollector.jacksonville.gov/Taxes/Local-Business-Tax",
  },
  {
    t: "Guía de la Ciudad para abrir un negocio",
    d: "Zonificación, certificado de uso, impuestos locales y estatales.",
    href: "https://jacksonville.gov/departments/office-of-economic-development/small-business/starting-a-new-business",
  },
  {
    t: "Asesoría gratis: Florida SBDC en UNF",
    d: "Consultores sin costo, algunos bilingües, en persona o virtual. Lleva tu plan impreso.",
    href: "https://www.unf.edu/sbdc/",
  },
];

export function LocalResources() {
  return (
    <section className="card no-print p-6">
      <h2 className="text-lg font-extrabold text-navy">📍 Recursos en Jacksonville</h2>
      <p className="mt-1 text-sm text-muted">Pasos oficiales y ayuda gratuita para formalizar tu negocio.</p>
      <ul className="mt-4 space-y-3">
        {RECURSOS.map((r) => (
          <li key={r.href}>
            <a href={r.href} target="_blank" rel="noopener noreferrer" className="group block">
              <span className="font-semibold text-navy group-hover:underline">{r.t} ↗</span>
              <span className="block text-sm text-muted">{r.d}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
