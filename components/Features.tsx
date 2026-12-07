"use client";
import type { ReactNode } from "react";

const icons: Record<string, ReactNode> = {
  sun: (
    <svg viewBox="0 0 64 64" className="ico ico-sun">
      <path d="M8 44 A24 24 0 0 1 56 44" className="ico-line dashed" />
      <line x1="4" y1="44" x2="60" y2="44" className="ico-line" />
      <g className="ico-orbit"><circle cx="8" cy="44" r="5" className="ico-fill" /></g>
    </svg>
  ),
  glass: (
    <svg viewBox="0 0 64 64" className="ico ico-glass">
      <defs>
        <radialGradient id="g-glass" cx="45%" cy="40%" r="60%">
          <stop offset="0" className="stop-light" />
          <stop offset="1" className="stop-clear" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="28" r="20" fill="url(#g-glass)" className="ico-line" />
      <path d="M22 28 C 26 20, 38 20, 42 28 S 30 38, 26 30" className="ico-line ico-swirl" />
      <path d="M26 50 h12 l2 8 h-16z" className="ico-line" />
    </svg>
  ),
  ring: (
    <svg viewBox="0 0 64 64" className="ico ico-ring">
      <ellipse cx="32" cy="34" rx="24" ry="10" className="ico-line" />
      <g className="ico-finger"><circle cx="56" cy="34" r="4.5" className="ico-fill" /></g>
    </svg>
  ),
  quiet: (
    <svg viewBox="0 0 64 64" className="ico ico-quiet">
      <g className="ico-wave"><path d="M4 32 q 5 -14 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0" className="ico-line" /></g>
    </svg>
  ),
  offline: (
    <svg viewBox="0 0 64 64" className="ico ico-offline">
      {Array.from({ length: 35 }).map((_, i) => {
        const x = 8 + (i % 7) * 8;
        const y = 14 + Math.floor(i / 7) * 9;
        return <circle key={i} cx={x} cy={y} r="2.2" className="ico-dot" style={{ animationDelay: `${i * 28}ms` }} />;
      })}
    </svg>
  ),
  life: (
    <svg viewBox="0 0 64 64" className="ico ico-life">
      <circle cx="32" cy="32" r="22" className="ico-line faint" />
      <circle cx="32" cy="32" r="22" className="ico-line ico-progress" pathLength={100} />
      <circle cx="32" cy="32" r="6" className="ico-fill" />
    </svg>
  ),
};

const FEATURES = [
  { icon: "sun", title: "Follows your sun", body: "Reads sunrise and sunset for your location and moves between 2,200 K and 5,600 K across the day." },
  { icon: "glass", title: "Hand-blown opal glass", body: "The glass melts the LEDs into one soft volume of light, with no visible hotspot from any angle." },
  { icon: "ring", title: "Touch the rim", body: "Slide a finger along the brass ring to dim. Tap twice to hold the current light until morning." },
  { icon: "quiet", title: "Completely silent", body: "No fan, no hum and no blinking status light. When it is on, it simply glows." },
  { icon: "offline", title: "Works offline", body: "A full year of solar data lives on the lamp. No account and no app are needed to set it up." },
  { icon: "life", title: "Made to last", body: "A replaceable LED module rated for 50,000 hours, about seventeen years of evenings." },
];

export default function Features() {
  return (
    <section id="details" data-section="features" className="features">
      <div className="section-head">
        <h2 className="h2">Built around one idea: light should follow the sun.</h2>
        <p className="lead">Everything else about Lueur is there to stay out of the way.</p>
      </div>
      <div className="feature-grid">
        {FEATURES.map((f) => (
          <article
            key={f.title}
            className="feature"
            data-feature={f.icon}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
            }}
          >
            <div className="feature-icon">{icons[f.icon]}</div>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
