import { useMemo, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAnimatedCanvas } from "@/hooks/use-animated-canvas";
import { REGIMES, regimeShare, simulate, valueAtRisk } from "@/lib/sim";

const PATHS = 5000;
const STEPS = 63; // one trading quarter
const DRAWN = 140;

/** Interactive version of the Systemic Risk Engine's Monte Carlo core. */
export function RiskDemo() {
  const [vol, setVol] = useState(1);
  const [crisis, setCrisis] = useState(0.6);
  const [seed, setSeed] = useState(42);
  const ref = useRef<HTMLCanvasElement>(null);

  const { sim, risk, share } = useMemo(() => {
    const sim = simulate({ paths: PATHS, steps: STEPS, seed, volMultiplier: vol, crisisProb: crisis / 100 });
    return { sim, risk: valueAtRisk(sim.terminal, 0.95), share: regimeShare(sim) };
  }, [vol, crisis, seed]);

  useAnimatedCanvas(
    ref,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const histW = Math.min(110, w * 0.26);
      const pw = w - histW - 12;
      const lo = -0.45;
      const hi = 0.45;
      const yOf = (ret: number) => h - ((Math.max(lo, Math.min(hi, ret)) - lo) / (hi - lo)) * h;

      // Grid and the zero-return line.
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (h / 4) * i);
        ctx.lineTo(pw, (h / 4) * i);
        ctx.stroke();
      }

      // A sample of the simulated paths in a neutral ink; crisis stretches in the crisis colour.
      ctx.lineWidth = 0.8;
      const calm = new Path2D();
      const storm = new Path2D();
      for (let p = 0; p < DRAWN; p++) {
        const base = p * (STEPS + 1);
        for (let s = 0; s < STEPS; s++) {
          const seg = sim.regimes[p * STEPS + s] === 2 ? storm : calm;
          seg.moveTo((s / STEPS) * pw, yOf(sim.prices[base + s] / 100 - 1));
          seg.lineTo(((s + 1) / STEPS) * pw, yOf(sim.prices[base + s + 1] / 100 - 1));
        }
      }
      ctx.strokeStyle = "rgba(235,229,220,0.14)";
      ctx.stroke(calm);
      ctx.strokeStyle = REGIMES[2].color + "99";
      ctx.stroke(storm);

      // Histogram of all terminal returns, on its side.
      const bins = 48;
      const counts = new Array(bins).fill(0);
      sim.terminal.forEach((r) => {
        const b = Math.floor(((Math.max(lo, Math.min(hi - 1e-9, r)) - lo) / (hi - lo)) * bins);
        counts[b]++;
      });
      const max = Math.max(...counts);
      const bh = h / bins;
      counts.forEach((c, b) => {
        const ret = lo + ((b + 0.5) / bins) * (hi - lo);
        ctx.fillStyle = ret < -risk.var ? "rgba(210,71,95,0.85)" : "rgba(191,165,122,0.55)";
        ctx.fillRect(pw + 12, h - (b + 1) * bh + 0.5, (c / max) * histW, bh - 1);
      });

      // VaR line across both panels.
      const vy = yOf(-risk.var);
      ctx.strokeStyle = "#d2475f";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, vy);
      ctx.lineTo(w, vy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#d2475f";
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillText(`VaR₉₅ −${(risk.var * 100).toFixed(1)}%`, 6, vy - 6);
      ctx.strokeStyle = "rgba(235,229,220,0.35)";
      ctx.beginPath();
      ctx.moveTo(0, yOf(0));
      ctx.lineTo(pw, yOf(0));
      ctx.stroke();
    },
    { animate: false, deps: [sim, risk] },
  );

  return (
    <div className="flex h-full flex-col gap-4 p-5">
      <canvas
        ref={ref}
        className="h-56 w-full md:h-64"
        role="img"
        aria-label={`${PATHS} simulated quarterly paths. 95% value at risk is ${(risk.var * 100).toFixed(1)} percent.`}
      />

      <div className="grid grid-cols-3 gap-3 font-mono text-xs">
        <Stat label="VaR 95%" value={`−${(risk.var * 100).toFixed(1)}%`} accent />
        <Stat label="CVaR 95%" value={`−${(risk.cvar * 100).toFixed(1)}%`} accent />
        <Stat label="Median" value={`${risk.median >= 0 ? "+" : ""}${(risk.median * 100).toFixed(1)}%`} />
      </div>

      <div>
        <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {share.map((s, i) => (
            <div key={i} style={{ width: `${s * 100}%`, background: REGIMES[i].color }} />
          ))}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground">
          <span className="text-foreground/80">Time in each regime</span>
          {share.map((s, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: REGIMES[i].color }} />
              {REGIMES[i].name} <span className="text-foreground">{(s * 100).toFixed(0)}%</span>
            </span>
          ))}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Slider label="Volatility" value={vol} min={0.5} max={2} step={0.1} display={`${vol.toFixed(1)}×`} onChange={setVol} />
        <Slider
          label="Daily crisis probability"
          value={crisis}
          min={0}
          max={6}
          step={0.2}
          display={`${crisis.toFixed(1)}%`}
          onChange={setCrisis}
        />
        <button
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-foreground transition hover:border-gold/70 hover:text-gold"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Rerun 5,000
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-md border border-white/10 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={accent ? "mt-1 text-base text-[#d98a74]" : "mt-1 text-base text-foreground"}>{value}</div>
    </div>
  );
}

function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block font-mono text-[11px] text-muted-foreground">
      <span className="flex justify-between">
        {props.label}
        <span className="text-foreground">{props.display}</span>
      </span>
      <input
        type="range"
        className="mt-2 w-full accent-[hsl(var(--gold))]"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
    </label>
  );
}
