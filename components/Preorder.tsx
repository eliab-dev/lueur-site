"use client";
import { useLueur, type Finish } from "./store";

const FINISHES: { id: Finish; name: string; color: string; note: string }[] = [
  { id: "chalk", name: "Chalk", color: "#E4DFD6", note: "Matte mineral white" },
  { id: "smoke", name: "Smoke", color: "#34353B", note: "Satin graphite" },
  { id: "copper", name: "Copper", color: "#B8683A", note: "Brushed, ages naturally" },
];

export default function Preorder() {
  const finish = useLueur((s) => s.finish);
  const setFinish = useLueur((s) => s.setFinish);
  const current = FINISHES.find((f) => f.id === finish)!;
  return (
    <section id="reserve" data-section="preorder" className="preorder">
      <div className="preorder-card">
        <h2 className="preorder-title">Lueur</h2>
        <p className="preorder-sub">The first edition is made in batches of 500.</p>
        <div className="price-row">
          <span className="price">€480</span>
          <span className="ship">First units ship in March 2027</span>
        </div>
        <fieldset className="finishes">
          <legend>Finish: <strong>{current.name}</strong> <span>{current.note}</span></legend>
          <div className="swatches">
            {FINISHES.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`swatch ${finish === f.id ? "on" : ""}`}
                aria-pressed={finish === f.id}
                onClick={() => setFinish(f.id)}
              >
                <span className="swatch-dot" style={{ background: f.color }} />
                {f.name}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="button" className="reserve">Reserve with a €40 deposit</button>
        <p className="fine">The deposit is refundable until your lamp ships.</p>
      </div>
    </section>
  );
}
