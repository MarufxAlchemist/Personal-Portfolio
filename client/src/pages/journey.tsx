import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { journey } from "@/content/portfolio";
import { PageHeader } from "@/components/layout";
import { cn } from "@/lib/utils";

const W = 220; // plate width
const TOP = W * 0.25; // half-height of the top face
const DEPTH = 30;
const BOX_H = TOP * 2 + DEPTH;

// Stone plates, a little darker with age; the selected one turns brass.
const SHADES = [
  { top: "#4a4540", left: "#2e2b28", right: "#221f1d" },
  { top: "#433e3a", left: "#2a2724", right: "#1f1d1b" },
  { top: "#3c3834", left: "#262321", right: "#1c1a18" },
  { top: "#36322f", left: "#22201e", right: "#1a1816" },
  { top: "#302d2a", left: "#1f1d1b", right: "#171514" },
];
const BRASS = { top: "#bfa57a", left: "#8a7656", right: "#6a5a42" };

function Plate({ shade: base, active }: { shade: (typeof SHADES)[number]; active: boolean }) {
  const shade = active ? BRASS : base;
  const t = `${W / 2},0 ${W},${TOP} ${W / 2},${TOP * 2} 0,${TOP}`;
  const l = `0,${TOP} ${W / 2},${TOP * 2} ${W / 2},${TOP * 2 + DEPTH} 0,${TOP + DEPTH}`;
  const r = `${W / 2},${TOP * 2} ${W},${TOP} ${W},${TOP + DEPTH} ${W / 2},${TOP * 2 + DEPTH}`;
  const grid = [0.25, 0.5, 0.75];
  return (
    <svg viewBox={`-2 -2 ${W + 4} ${BOX_H + 4}`} className="w-full overflow-visible" aria-hidden>
      <polygon points={l} fill={shade.left} stroke="#0d0c0b" strokeWidth={1} />
      <polygon points={r} fill={shade.right} stroke="#0d0c0b" strokeWidth={1} />
      <polygon points={t} fill={shade.top} stroke="#0d0c0b" strokeWidth={1} />
      {/* Engraved grid on the top face. */}
      {grid.map((g) => (
        <g key={g} stroke="rgba(0,0,0,0.22)" strokeWidth={0.8}>
          <line x1={(W / 2) * g} y1={TOP - TOP * g} x2={W / 2 + (W / 2) * g} y2={TOP * 2 - TOP * g} />
          <line x1={(W / 2) * g} y1={TOP + TOP * g} x2={W / 2 + (W / 2) * g} y2={TOP * g} />
        </g>
      ))}
    </svg>
  );
}

export default function JourneyPage() {
  const [selected, setSelected] = useState(0);
  const stop = journey[selected];

  return (
    <>
      <PageHeader
        label="Journey"
        title="The journey so far"
        intro="Each plate is a place or a milestone. The newest sits on top. Select one to read about it."
      />

      <section className="container mx-auto px-5 py-16 md:px-10 md:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1fr]">
          <ol className="mx-auto flex w-full max-w-md flex-col">
            {journey.map((j, i) => (
              <li key={j.short} className="-mt-2 first:mt-0">
                <button
                  onClick={() => setSelected(i)}
                  aria-pressed={selected === i}
                  className="group grid w-full grid-cols-[6.5rem_1fr] items-center gap-4 text-left"
                >
                  <span className="text-right">
                    <span
                      className={cn(
                        "inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                        selected === i ? "border-gold/70 text-gold" : "border-white/15 text-muted-foreground",
                      )}
                    >
                      {j.badge}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block font-display text-2xl font-medium transition",
                        selected === i ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
                      )}
                    >
                      {j.short}
                    </span>
                  </span>
                  <motion.span
                    className="block"
                    animate={{ x: selected === i ? 18 : 0 }}
                    whileHover={{ x: selected === i ? 18 : 8 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  >
                    <Plate shade={SHADES[Math.min(i, SHADES.length - 1)]} active={selected === i} />
                  </motion.span>
                </button>
              </li>
            ))}
          </ol>

          <div className="lg:sticky lg:top-32">
            <AnimatePresence mode="wait">
              <motion.article
                key={stop.short}
                className="panel p-7 md:p-9"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                aria-live="polite"
              >
                <p className="eyebrow">
                  {stop.period} · {stop.kind}
                </p>
                <h2 className="mt-3 font-display text-2xl font-medium text-foreground md:text-3xl">{stop.place}</h2>
                <p className="mt-1 font-display text-lg italic text-gold">{stop.role}</p>
                <p className="mt-5 leading-relaxed text-muted-foreground">{stop.text}</p>
                {stop.tags && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {stop.tags.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}
