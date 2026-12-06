const ITEMS = [
  'Prestiti da 5.000€ a 500.000€',
  'Tasso fisso dal 2%',
  'Esito in 48 ore',
  'Zero spese nascoste',
  'Intermediario OAM n. A23741',
  'Firma elettronica',
  '4,8/5 · 326 recensioni',
] as const;

export default function ValueTicker() {
  const strip = (ariaHidden: boolean) => (
    <ul aria-hidden={ariaHidden || undefined} className="flex shrink-0 items-center">
      {ITEMS.map((item) => (
        <li
          key={item}
          className="flex items-center gap-6 pr-6 text-[11px] font-bold uppercase tracking-[0.22em] text-white/45"
        >
          <span>{item}</span>
          <span aria-hidden className="text-[9px] text-secondary/80">✦</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="border-y border-white/5 bg-primary-deep py-3" role="region" aria-label="I nostri punti di forza">
      <div className="marquee">
        <div className="marquee-track">
          {strip(false)}
          {strip(true)}
        </div>
      </div>
    </div>
  );
}
