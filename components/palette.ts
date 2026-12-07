// Time-of-day model. t runs 0 → 1 across four keyframes:
// 0 = dawn, 1/3 = midday, 2/3 = dusk, 1 = night.
export type RGB = [number, number, number];

const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export type Key = {
  name: string;
  short: string;
  minutes: number;
  kelvin: number;
  brightness: number;
  top: RGB;
  mid: RGB;
  horizon: RGB;
  sun: [number, number];
  stars: number;
};

export const KEYS: Key[] = [
  { name: "First light", short: "Dawn", minutes: 372, kelvin: 3000, brightness: 0.62,
    top: hex("#1B2250"), mid: hex("#6B5A8F"), horizon: hex("#F2A688"), sun: [0.2, 0.53], stars: 0.2 },
  { name: "Clear focus", short: "Midday", minutes: 820, kelvin: 5600, brightness: 1.0,
    top: hex("#4F88C6"), mid: hex("#9DC2E6"), horizon: hex("#EAF0F6"), sun: [0.42, 0.93], stars: 0 },
  { name: "Golden hour", short: "Dusk", minutes: 1145, kelvin: 2700, brightness: 0.8,
    top: hex("#150E33"), mid: hex("#682B5A"), horizon: hex("#EF7B45"), sun: [0.6, 0.525], stars: 0.25 },
  { name: "Night watch", short: "Night", minutes: 1410, kelvin: 2200, brightness: 0.42,
    top: hex("#03040B"), mid: hex("#080C22"), horizon: hex("#192043"), sun: [0.78, 0.3], stars: 1 },
];

export const STOPS = [0, 1 / 3, 2 / 3, 1];

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const mix3 = (a: RGB, b: RGB, f: number): RGB => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (f: number) => f * f * (3 - 2 * f);

export function kelvinToRGB(k: number): RGB {
  const t = k / 100;
  let r: number, g: number, b: number;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  return [clamp(r / 255), clamp(g / 255), clamp(b / 255)];
}

export type Look = {
  top: RGB; mid: RGB; horizon: RGB; light: RGB; sun: [number, number];
  kelvin: number; brightness: number; stars: number; minutes: number;
  tone: number; // 0 = dark UI on bright sky? no: 0 = light text, 1 = dark text
  phase: string; phaseIndex: number;
};

export function look(t: number): Look {
  const seg = clamp(t, 0, 1) * 3;
  const i = Math.min(2, Math.floor(seg));
  const f = smooth(clamp(seg - i));
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const kelvin = lerp(a.kelvin, b.kelvin, f);
  const top = mix3(a.top, b.top, f);
  const mid = mix3(a.mid, b.mid, f);
  const horizon = mix3(a.horizon, b.horizon, f);
  const behind = mix3(mid, horizon, 0.45);
  const lum = 0.2126 * behind[0] + 0.7152 * behind[1] + 0.0722 * behind[2];
  const tone = clamp((lum - 0.5) / 0.16);
  const phaseIndex = Math.round(clamp(t) * 3);
  return {
    top, mid, horizon,
    light: kelvinToRGB(kelvin),
    sun: [lerp(a.sun[0], b.sun[0], f), lerp(a.sun[1], b.sun[1], f)],
    kelvin,
    brightness: lerp(a.brightness, b.brightness, f),
    stars: lerp(a.stars, b.stars, f),
    minutes: lerp(a.minutes, b.minutes, clamp(seg - i)),
    tone: smooth(tone),
    phase: KEYS[phaseIndex].name,
    phaseIndex,
  };
}

export const toCss = (c: RGB, a = 1) =>
  a >= 1
    ? `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`
    : `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)} / ${a.toFixed(3)})`;

export const clock = (minutes: number) => {
  const m = Math.round(minutes) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export { mix3, clamp, lerp };
