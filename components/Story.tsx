"use client";
import { AnimatePresence, motion } from "motion/react";
import { useLueur } from "./store";

const CHAPTERS = [
  { time: "06:12", title: "First light", body: "Lueur wakes with a slow sunrise, half an hour before your alarm. No switch, no glare, just a room that warms up with you." },
  { time: "13:40", title: "Clear focus", body: "At midday it matches daylight at 5,600 K, bright enough to read the fine print and cool enough to keep you sharp." },
  { time: "19:05", title: "Golden hour", body: "As the sun drops, so does Lueur. The light turns amber and softens, the way evenings used to feel." },
  { time: "23:30", title: "Night watch", body: "After dark it settles into a 2,200 K ember, enough to find your way without waking anyone else." },
];

export default function Story() {
  const storyTime = useLueur((s) => s.storyTime);
  const t = storyTime ?? 0;
  const idx = Math.round(t * 3);
  const c = CHAPTERS[idx];
  return (
    <section id="hours" data-section="story" className="story">
      <div className="story-sticky">
        <ol className="story-rail" aria-label="Chapters">
          {CHAPTERS.map((ch, i) => (
            <li key={ch.time} className={i === idx ? "on" : i < idx ? "past" : ""}>
              <span className="rail-time">{ch.time}</span>
              <span className="rail-name">{ch.title}</span>
            </li>
          ))}
          <span className="rail-fill" style={{ transform: `scaleY(${t})` }} />
        </ol>
        <div className="story-copy">
          <AnimatePresence mode="wait">
            <motion.div
              key={c.time}
              initial={{ opacity: 0, y: 28, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="story-time">{c.time}</p>
              <h2 className="story-title">{c.title}</h2>
              <p className="story-body">{c.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
