const SPECS: [string, string][] = [
  ["Light", "2,200 to 5,600 K, up to 1,000 lm"],
  ["Colour rendering", "CRI 97, R9 above 90"],
  ["Glass", "Hand-blown opal, Ø 220 mm"],
  ["Base", "Anodised aluminium with a brass dimming ring"],
  ["Height", "340 mm"],
  ["Weight", "2.4 kg"],
  ["Power", "USB-C PD, 18 W max, 0.3 W standby"],
  ["Connectivity", "Matter over Thread, Bluetooth LE"],
];

export default function Specs() {
  return (
    <section id="specs" data-section="specs" className="specs">
      <div className="specs-panel">
        <figure className="specs-drawing" aria-label="Side elevation of Lueur with dimensions">
          <svg viewBox="0 0 420 460">
            <defs>
              <radialGradient id="g-spec-orb" cx="48%" cy="44%" r="58%">
                <stop offset="0" className="stop-light" />
                <stop offset="0.7" className="stop-light-soft" />
                <stop offset="1" className="stop-clear" />
              </radialGradient>
            </defs>
            <circle cx="190" cy="168" r="110" fill="url(#g-spec-orb)" className="draw-line" />
            <path d="M150 300 h80 l10 62 h-100 z" className="draw-line" />
            <line x1="148" y1="302" x2="232" y2="302" className="draw-accent" />
            <line x1="40" y1="364" x2="380" y2="364" className="draw-line faint" />
            {/* height */}
            <line x1="340" y1="58" x2="340" y2="362" className="draw-dim" />
            <line x1="330" y1="58" x2="350" y2="58" className="draw-dim" />
            <line x1="330" y1="362" x2="350" y2="362" className="draw-dim" />
            <text x="356" y="216" className="draw-label">340</text>
            {/* glass diameter */}
            <line x1="80" y1="30" x2="300" y2="30" className="draw-dim" />
            <line x1="80" y1="22" x2="80" y2="38" className="draw-dim" />
            <line x1="300" y1="22" x2="300" y2="38" className="draw-dim" />
            <text x="190" y="18" textAnchor="middle" className="draw-label">Ø 220</text>
            {/* base */}
            <line x1="140" y1="392" x2="240" y2="392" className="draw-dim" />
            <line x1="140" y1="384" x2="140" y2="400" className="draw-dim" />
            <line x1="240" y1="384" x2="240" y2="400" className="draw-dim" />
            <text x="190" y="420" textAnchor="middle" className="draw-label">Ø 100</text>
          </svg>
          <figcaption>Dimensions in millimetres</figcaption>
        </figure>
        <div className="specs-list">
          <h2 className="h2">Specifications</h2>
          <dl>
            {SPECS.map(([k, v]) => (
              <div key={k} className="spec-row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
