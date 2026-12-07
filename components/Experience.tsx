"use client";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import { useEffect } from "react";
import { live } from "./live";
import { clamp, clock, look, toCss, type RGB } from "./palette";
import { useLueur, type Finish } from "./store";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const LIGHT_TEXT: RGB = [0.984, 0.965, 0.937];
const DARK_TEXT: RGB = [0.063, 0.086, 0.165];
const mix = (a: RGB, b: RGB, f: number): RGB => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
const rgbTriplet = (c: RGB) => `${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)}`;

declare global {
  interface Window {
    __lueur?: {
      setInstant: (t: number) => void;
      setUserTime: (t: number) => void;
      scrollTo: (y: number) => void;
      scrollToId: (id: string, immediate?: boolean) => void;
      setFinish: (f: Finish) => void;
      setPointer: (x: number, y: number, instant?: boolean) => void;
      sections: () => Record<string, { top: number; height: number }>;
      ready: boolean;
    };
  }
}

export default function Experience() {
  useEffect(() => {
    const root = document.documentElement;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
    let raf = 0;
    let last = performance.now();
    let lastReadout = "";
    let lastStory = -1;

    const onPointer = (e: PointerEvent) => {
      live.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const sectionEls = () => Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      lenis.raf(now);
      const s = useLueur.getState();

      // which section owns the viewport centre
      const mid = window.innerHeight * 0.5;
      let active = "hero";
      for (const el of sectionEls()) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid) active = el.dataset.section || active;
        if (el.dataset.section === "story") {
          const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
          const inStory = r.top <= 1 && r.bottom >= window.innerHeight - 1;
          const t = clamp(p * 1.24 - 0.12);
          if (inStory) {
            if (Math.abs(t - lastStory) > 0.0004) {
              lastStory = t;
              s.setStoryTime(t);
            }
          } else if (s.storyTime !== null) {
            lastStory = -1;
            s.setStoryTime(null);
          }
        }
      }
      if (active !== s.section) s.setSection(active);

      const target = useLueur.getState().storyTime ?? s.userTime;
      live.vis += (target - live.vis) * (1 - Math.exp(-dt * 3.4));
      const k = 1 - Math.exp(-dt * 5);
      live.ptr.x += (live.pointer.x - live.ptr.x) * k;
      live.ptr.y += (live.pointer.y - live.ptr.y) * k;
      const L = look(live.vis);
      live.look = L;

      const text = mix(LIGHT_TEXT, DARK_TEXT, L.tone);
      root.style.setProperty("--top", toCss(L.top));
      root.style.setProperty("--mid", toCss(L.mid));
      root.style.setProperty("--horizon", toCss(L.horizon));
      root.style.setProperty("--light-rgb", rgbTriplet(L.light));
      root.style.setProperty("--text-rgb", rgbTriplet(text));
      root.style.setProperty("--tone", L.tone.toFixed(3));
      root.style.setProperty("--surface", L.tone > 0.5 ? `rgb(255 255 255 / ${(0.34 + 0.12 * L.tone).toFixed(3)})` : `rgb(6 7 20 / ${(0.4 - 0.1 * L.tone).toFixed(3)})`);
      root.style.setProperty("--ink-on-light", L.tone > 0.5 ? "#0f1526" : "#14100c");

      const readout = {
        clock: clock(L.minutes),
        kelvin: Math.round(L.kelvin / 50) * 50,
        phase: L.phase,
        bright: Math.round(L.brightness * 100),
        phaseIndex: L.phaseIndex,
      };
      const key = `${readout.clock}|${readout.kelvin}|${readout.phase}|${readout.bright}`;
      if (key !== lastReadout) {
        lastReadout = key;
        s.setReadout(readout);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { duration: 1.6 });
    };
    document.addEventListener("click", onAnchor);

    window.__lueur = {
      setInstant: (t) => {
        useLueur.getState().setUserTime(t);
        useLueur.getState().setStoryTime(null);
        live.vis = t;
        live.look = look(t);
      },
      setUserTime: (t) => useLueur.getState().setUserTime(t),
      scrollTo: (y) => lenis.scrollTo(y, { immediate: true, force: true }),
      scrollToId: (id, immediate = true) => {
        const el = document.getElementById(id);
        if (el) lenis.scrollTo(el, { immediate, force: true });
      },
      setFinish: (f) => useLueur.getState().setFinish(f),
      setPointer: (x, y, instant = false) => {
        live.pointer.x = x;
        live.pointer.y = y;
        if (instant) {
          live.ptr.x = x;
          live.ptr.y = y;
        }
      },
      sections: () => {
        const out: Record<string, { top: number; height: number }> = {};
        for (const el of sectionEls()) {
          const r = el.getBoundingClientRect();
          out[el.dataset.section!] = { top: r.top + window.scrollY, height: r.height };
        }
        return out;
      },
      ready: true,
    };

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("click", onAnchor);
    };
  }, []);

  return (
    <div className="scene-layer" aria-hidden>
      <Scene />
    </div>
  );
}
