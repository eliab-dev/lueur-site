"use client";
import { useLueur } from "./store";

export function Readout({ className = "" }: { className?: string }) {
  const r = useLueur((s) => s.readout);
  return (
    <div className={`readout ${className}`}>
      <span className="readout-clock">{r.clock}</span>
      <span className="readout-cell">
        <b>{r.kelvin.toLocaleString("en-US")} K</b>
        <i>colour temperature</i>
      </span>
      <span className="readout-cell">
        <b>{r.phase}</b>
        <i>{r.bright} % output</i>
      </span>
    </div>
  );
}

export function Nav() {
  return (
    <header className="nav">
      <a href="#top" className="nav-mark">Lueur</a>
      <nav className="nav-links">
        <a href="#day">The day</a>
        <a href="#hours">Four hours</a>
        <a href="#details">Details</a>
        <a href="#specs">Specs</a>
      </nav>
      <a href="#reserve" className="nav-cta">Reserve</a>
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" data-section="hero" className="hero">
      <div className="hero-copy">
        <p className="hero-lede">A lamp that keeps the sun’s hours.</p>
        <h1 className="wordmark" aria-label="Lueur">Lueur</h1>
      </div>
      <Readout className="hero-readout" />
      <a href="#day" className="scroll-cue">
        <span>Follow the light</span>
        <span className="scroll-line" />
      </a>
    </section>
  );
}
