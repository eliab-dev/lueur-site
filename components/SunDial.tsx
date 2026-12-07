"use client";
import { useRef, useState } from "react";
import { KEYS, STOPS } from "./palette";
import { useLueur } from "./store";
import { live } from "./live";
import { useEffect } from "react";

const CX = 500, CY = 330, RX = 430, RY = 250;
const angle = (t: number) => ((180 - 270 * t) * Math.PI) / 180;
const pt = (t: number) => [CX + RX * Math.cos(angle(t)), CY - RY * Math.sin(angle(t))] as const;

function progressPath(t: number) {
  const [x, y] = pt(t);
  if (t <= 2 / 3) return `M ${CX - RX} ${CY} A ${RX} ${RY} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  return `M ${CX - RX} ${CY} A ${RX} ${RY} 0 0 1 ${CX + RX} ${CY} A ${RX} ${RY} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
}

export default function SunDial() {
  const svg = useRef<SVGSVGElement>(null);
  const setUserTime = useLueur((s) => s.setUserTime);
  const readout = useLueur((s) => s.readout);
  const [t, setT] = useState(2 / 3);
  const dragging = useRef(false);

  // follow the visual time so the knob glides when stops are clicked
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setT((prev) => (Math.abs(prev - live.vis) > 0.0005 ? live.vis : prev));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const fromEvent = (e: React.PointerEvent) => {
    const el = svg.current!;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 1000;
    const y = ((e.clientY - r.top) / r.height) * 600;
    let deg = (Math.atan2((CY - y) / RY, (x - CX) / RX) * 180) / Math.PI;
    if (deg < -90) deg = deg < -135 ? 180 : -90;
    setUserTime(Math.min(1, Math.max(0, (180 - deg) / 270)));
  };

  const [kx, ky] = pt(t);
  return (
    <div className="dial">
      <svg
        ref={svg}
        className="dial-svg"
        viewBox="0 0 1000 600"
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          fromEvent(e);
        }}
        onPointerMove={(e) => dragging.current && fromEvent(e)}
        onPointerUp={() => (dragging.current = false)}
        role="slider"
        aria-label="Time of day"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(t * 100)}
        aria-valuetext={readout.clock}
        tabIndex={0}
        onKeyDown={(e) => {
          const cur = useLueur.getState().userTime;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") setUserTime(cur + 0.02);
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") setUserTime(cur - 0.02);
        }}
      >
        <defs>
          <filter id="knobGlow" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <line x1="20" y1={CY} x2="980" y2={CY} className="dial-horizon" />
        <path d={`M ${CX - RX} ${CY} A ${RX} ${RY} 0 0 1 ${CX + RX} ${CY}`} className="dial-track" />
        <path d={`M ${CX + RX} ${CY} A ${RX} ${RY} 0 0 1 ${CX} ${CY + RY}`} className="dial-track night" />
        <path d={progressPath(t)} className="dial-progress" />
        {STOPS.map((s, i) => {
          const [x, y] = pt(s);
          const lx = i === 0 ? x - 18 : i === 2 ? x + 18 : x;
          const ly = i === 1 ? y - 34 : i === 3 ? y + 46 : y - 22;
          const anchor = i === 0 ? "end" : i === 2 ? "start" : "middle";
          return (
            <g key={i} className={`dial-stop ${readout.phaseIndex === i ? "on" : ""}`} onPointerDown={(e) => { e.stopPropagation(); setUserTime(s); }}>
              <circle cx={x} cy={y} r="5" />
              <text x={lx} y={ly} textAnchor={anchor}>
                <tspan className="dial-stop-time">{["06:12", "13:40", "19:05", "23:30"][i]}</tspan>
                <tspan x={lx} dy="22" className="dial-stop-name">{KEYS[i].short}</tspan>
              </text>
            </g>
          );
        })}
        <circle cx={kx} cy={ky} r="30" className="dial-knob-glow" filter="url(#knobGlow)" />
        <circle cx={kx} cy={ky} r="27" className="dial-knob-ring" />
        <circle cx={kx} cy={ky} r="15" className="dial-knob" />
      </svg>
    </div>
  );
}
