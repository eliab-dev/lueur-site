"use client";
import { create } from "zustand";

export type Finish = "chalk" | "smoke" | "copper";
export type Layout = { x: number; y: number; s: number };

export const LAYOUTS: Record<string, Layout> = {
  hero: { x: 1.85, y: 0, s: 1 },
  dial: { x: 0, y: 0.05, s: 0.78 },
  story: { x: 2.05, y: 0, s: 1 },
  features: { x: 3.35, y: 1.55, s: 0.42 },
  specs: { x: 3.35, y: 1.55, s: 0.42 },
  preorder: { x: -1.95, y: 0, s: 0.95 },
};

type Readout = { clock: string; kelvin: number; phase: string; bright: number; phaseIndex: number };

type State = {
  userTime: number;
  storyTime: number | null;
  vis: number;
  section: string;
  finish: Finish;
  pointer: { x: number; y: number };
  readout: Readout;
  setUserTime: (t: number) => void;
  setStoryTime: (t: number | null) => void;
  setSection: (s: string) => void;
  setFinish: (f: Finish) => void;
  setReadout: (r: Readout) => void;
};

export const useLueur = create<State>((set) => ({
  userTime: 2 / 3,
  storyTime: null,
  vis: 2 / 3,
  section: "hero",
  finish: "chalk",
  pointer: { x: 0, y: 0 },
  readout: { clock: "19:05", kelvin: 2700, phase: "Golden hour", bright: 80, phaseIndex: 2 },
  setUserTime: (t) => set({ userTime: Math.min(1, Math.max(0, t)) }),
  setStoryTime: (t) => set({ storyTime: t }),
  setSection: (s) => set({ section: s }),
  setFinish: (f) => set({ finish: f }),
  setReadout: (r) => set({ readout: r }),
}));
