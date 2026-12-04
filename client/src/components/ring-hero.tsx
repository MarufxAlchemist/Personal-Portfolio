import { useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { simulate } from "@/lib/sim";
import { useAnimatedCanvas } from "@/hooks/use-animated-canvas";
import { Ring3D } from "./ring-3d";

export const STEPS = 140;
const PATHS = 1500;

interface Fan {
  p5: Float32Array;
  p25: Float32Array;
  p50: Float32Array;
  p75: Float32Array;
  p95: Float32Array;
  min: number;
  max: number;
}

let cached: Fan | null = null;

/** Percentile bands of a regime-switching Monte Carlo, computed once per page load. */
function getFan(): Fan {
  if (cached) return cached;
  const sim = simulate({ paths: PATHS, steps: STEPS, seed: 11 });
  const n = STEPS + 1;
  const fan: Fan = {
    p5: new Float32Array(n),
    p25: new Float32Array(n),
    p50: new Float32Array(n),
    p75: new Float32Array(n),
    p95: new Float32Array(n),
    min: Infinity,
    max: -Infinity,
  };
  const col = new Float32Array(PATHS);
  const q = (p: number) => col[Math.min(PATHS - 1, Math.floor(p * PATHS))];
  for (let s = 0; s < n; s++) {
    for (let p = 0; p < PATHS; p++) col[p] = sim.prices[p * n + s];
    col.sort();
    fan.p5[s] = q(0.05);
    fan.p25[s] = q(0.25);
    fan.p50[s] = q(0.5);
    fan.p75[s] = q(0.75);
    fan.p95[s] = q(0.95);
    fan.min = Math.min(fan.min, fan.p5[s]);
    fan.max = Math.max(fan.max, fan.p95[s]);
  }
  cached = fan;
  return fan;
}

// Single-hue sequential encoding: wider band lighter, median strongest.
const BRASS = "191, 165, 122";
const INK_MUTED = "rgba(160, 152, 140, 0.9)";

/**
 * The home page centrepiece: the ring, turning slowly as you scroll, above a
 * Monte Carlo fan chart that grows one trading day at a time.
 */
export function RingHero({ progress }: { progress: MotionValue<number> }) {
  const glow = useTransform(progress, [0, 1], [0.35, 0.7]);

  return (
    <div className="flex w-full flex-col items-center">
      <div className="relative w-[80%]">
        <motion.div
          className="absolute inset-[15%] rounded-full bg-[radial-gradient(circle,rgba(191,150,90,0.3),transparent_70%)] blur-2xl"
          style={{ opacity: glow }}
          aria-hidden
        />
        {/* One full sideways turn over the length of the home page chapters. */}
        <Ring3D progress={progress} className="relative aspect-[1/0.86] w-full" />
      </div>
      <FanChart progress={progress} />
    </div>
  );
}

function FanChart({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hover = useRef<number | null>(null);
  const [readout, setReadout] = useState({ day: 0, hovering: false });
  const fan = getFan();

  useAnimatedCanvas(
    ref,
    (ctx, w, h) => {
      const padL = 30;
      const padR = 8;
      const padT = 6;
      const padB = 6;
      const pw = w - padL - padR;
      const ph = h - padT - padB;
      const lo = Math.floor(fan.min / 5) * 5;
      const hi = Math.ceil(fan.max / 5) * 5;
      const X = (s: number) => padL + (s / STEPS) * pw;
      const Y = (v: number) => padT + (1 - (v - lo) / (hi - lo)) * ph;
      let k = 0;
      let lastShown = -1;

      const band = (a: Float32Array, b: Float32Array, upto: number, alpha: number) => {
        ctx.beginPath();
        ctx.moveTo(X(0), Y(a[0]));
        for (let s = 1; s <= upto; s++) ctx.lineTo(X(s), Y(a[s]));
        for (let s = upto; s >= 0; s--) ctx.lineTo(X(s), Y(b[s]));
        ctx.closePath();
        ctx.fillStyle = `rgba(${BRASS}, ${alpha})`;
        ctx.fill();
      };

      return {
        frame: () => {
          const target = Math.min(1, Math.max(0, progress.get())) * STEPS;
          k += (target - k) * 0.12;
          if (Math.abs(target - k) < 0.05) k = target;
          const upto = Math.max(1, Math.round(k));

          ctx.clearRect(0, 0, w, h);

          // Recessive grid: start level and the axis bounds.
          ctx.font = "10px 'JetBrains Mono', monospace";
          ctx.textBaseline = "middle";
          ctx.textAlign = "right";
          for (const v of [lo, 100, hi]) {
            ctx.strokeStyle = v === 100 ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.06)";
            ctx.setLineDash(v === 100 ? [3, 4] : []);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padL, Y(v));
            ctx.lineTo(w - padR, Y(v));
            ctx.stroke();
            ctx.fillStyle = INK_MUTED;
            ctx.fillText(String(v), padL - 6, Y(v));
          }
          ctx.setLineDash([]);

          band(fan.p95, fan.p5, upto, 0.16);
          band(fan.p75, fan.p25, upto, 0.3);

          ctx.beginPath();
          ctx.moveTo(X(0), Y(fan.p50[0]));
          for (let s = 1; s <= upto; s++) ctx.lineTo(X(s), Y(fan.p50[s]));
          ctx.strokeStyle = `rgb(${BRASS})`;
          ctx.lineWidth = 2;
          ctx.lineJoin = "round";
          ctx.stroke();

          // Crosshair on hover, otherwise a marker at today's median.
          const hv = hover.current;
          const day = hv === null ? upto : Math.min(upto, Math.max(0, Math.round(((hv - padL) / pw) * STEPS)));
          if (hv !== null) {
            ctx.strokeStyle = "rgba(255,255,255,0.35)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(X(day), padT);
            ctx.lineTo(X(day), h - padB);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(X(day), Y(fan.p50[day]), 4, 0, Math.PI * 2);
          ctx.fillStyle = `rgb(${BRASS})`;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#0d0c0b";
          ctx.stroke();

          const key = day * 2 + (hv === null ? 0 : 1);
          if (key !== lastShown) {
            lastShown = key;
            setReadout({ day, hovering: hv !== null });
          }
        },
      };
    },
    { deps: [fan, progress] },
  );

  const d = readout.day;
  const fmt = (v: number) => v.toFixed(1);

  return (
    <figure className="mt-4 w-full">
      <figcaption className="mb-2 flex items-baseline justify-between gap-4 font-mono text-[11px] text-muted-foreground">
        <span>
          <span className="text-foreground">Monte Carlo fan chart</span> · {PATHS.toLocaleString()} regime-switching paths
        </span>
        <span className="shrink-0">
          Day <span className="text-foreground">{d}</span> / {STEPS}
        </span>
      </figcaption>
      <canvas
        ref={ref}
        className="h-36 w-full cursor-crosshair lg:h-40"
        role="img"
        aria-label={`Fan chart of ${PATHS} simulated price paths starting at 100 over ${STEPS} trading days. After ${STEPS} days the median is ${fmt(fan.p50[STEPS])}, and 90% of paths end between ${fmt(fan.p5[STEPS])} and ${fmt(fan.p95[STEPS])}.`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          hover.current = e.clientX - r.left;
        }}
        onPointerLeave={() => (hover.current = null)}
      />
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 rounded-full" style={{ background: `rgb(${BRASS})` }} />
          Median <span className="text-foreground">{fmt(fan.p50[d])}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm" style={{ background: `rgba(${BRASS}, 0.45)` }} />
          50% of paths {fmt(fan.p25[d])}–{fmt(fan.p75[d])}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm" style={{ background: `rgba(${BRASS}, 0.2)` }} />
          90% {fmt(fan.p5[d])}–{fmt(fan.p95[d])}
        </span>
      </p>
    </figure>
  );
}
