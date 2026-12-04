import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

type Messenger = "GRB" | "GW" | "FRB" | "NU" | "EP";

const KINDS: Record<Messenger, { label: string; source: string; color: string }> = {
  GRB: { label: "Gamma-ray burst", source: "Fermi GBM", color: "#338ced" },
  GW: { label: "Gravitational wave", source: "LVK", color: "#e76624" },
  FRB: { label: "Fast radio burst", source: "CHIME", color: "#00a888" },
  NU: { label: "Neutrino", source: "IceCube", color: "#9887ef" },
  EP: { label: "X-ray transient", source: "Einstein Probe", color: "#e24d8b" },
};
const ORDER = Object.keys(KINDS) as Messenger[];

interface Alert {
  id: string;
  kind: Messenger;
  ra: number;
  dec: number;
  t: number;
}

interface Match {
  a: Alert;
  b: Alert;
  sep: number;
  dt: number;
}

function separation(a: Alert, b: Alert) {
  const r = Math.PI / 180;
  const c =
    Math.sin(a.dec * r) * Math.sin(b.dec * r) + Math.cos(a.dec * r) * Math.cos(b.dec * r) * Math.cos((a.ra - b.ra) * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
}

let counter = 0;
function makeAlert(prev: Alert[], t: number): Alert {
  const last = prev[0];
  // Sometimes follow up the last alert from nearby on the sky, as real counterparts would.
  const near = last && Math.random() < 0.38;
  const kind = near ? ORDER.filter((k) => k !== last.kind)[Math.floor(Math.random() * 4)] : ORDER[Math.floor(Math.random() * 5)];
  counter++;
  return {
    id: `${kind}-${(2607120 + counter).toString(36).toUpperCase()}`,
    kind,
    ra: near ? (last.ra + (Math.random() - 0.5) * 16 + 360) % 360 : Math.random() * 360,
    dec: near ? Math.max(-85, Math.min(85, last.dec + (Math.random() - 0.5) * 14)) : Math.random() * 160 - 80,
    t,
  };
}

/** A simulated alert stream in the style of the AstroSentinel dashboard. */
export function AlertsDemo() {
  const reduced = useReducedMotion();
  const [alerts, setAlerts] = useState<Alert[]>(() => {
    const seed: Alert[] = [];
    for (let i = 0; i < 4; i++) seed.unshift(makeAlert(seed, i * 1.7));
    return seed;
  });
  const [match, setMatch] = useState<Match | null>(null);
  const clock = useRef(8);
  const latest = useRef(alerts);
  latest.current = alerts;

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      clock.current += 1.4 + Math.random() * 2;
      const prev = latest.current;
      const next = makeAlert(prev, clock.current);
      const hit = prev
        .slice(0, 3)
        .map((p) => ({ a: p, b: next, sep: separation(p, next), dt: next.t - p.t }))
        .find((m) => m.a.kind !== m.b.kind && m.sep < 12);
      if (hit) setMatch(hit);
      setAlerts([next, ...prev].slice(0, 5));
    }, 1900);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <div className="flex h-full flex-col gap-4 p-5 font-mono text-xs">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Kafka · alerts.normalized
          </span>
          <span>simulated feed · illustrative</span>
        </div>
        <ul className="flex h-[196px] flex-col gap-1.5 overflow-hidden" aria-live="off">
          <AnimatePresence initial={false}>
            {alerts.map((a) => (
              <motion.li
                key={a.id}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-between gap-2 rounded border border-white/5 bg-black/40 px-2.5 py-1.5"
              >
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: KINDS[a.kind].color }} />
                  <span className="text-foreground">{a.id}</span>
                </span>
                <span className="hidden text-muted-foreground sm:inline">{KINDS[a.kind].source}</span>
                <span className="text-muted-foreground">
                  {a.ra.toFixed(1)}°, {a.dec >= 0 ? "+" : ""}
                  {a.dec.toFixed(1)}°
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_1.15fr] sm:items-start">
        <SkyMap alerts={alerts} match={match} />
        <div className="min-h-[92px] rounded border border-gold/20 bg-gold/[0.04] p-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-gold">
            <Sparkles className="h-3 w-3" /> Correlation engine
          </p>
          {match ? (
            <p className="leading-relaxed text-foreground/85">
              {match.a.id} ↔ {match.b.id}: {KINDS[match.a.kind].label.toLowerCase()} and{" "}
              {KINDS[match.b.kind].label.toLowerCase()} {match.sep.toFixed(1)}° apart, {match.dt.toFixed(1)} s
              between them. Flagged as a candidate multi-messenger counterpart.
            </p>
          ) : (
            <p className="text-muted-foreground">Watching for events close in time and on the sky…</p>
          )}
        </div>
      </div>
    </div>
  );
}

function SkyMap({ alerts, match }: { alerts: Alert[]; match: Match | null }) {
  const W = 240;
  const H = 120;
  const px = (a: Alert) => ({ x: (a.ra / 360) * W, y: H / 2 - (a.dec / 90) * (H / 2) });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Sky map of recent alerts">
      <defs>
        <clipPath id="sky">
          <ellipse cx={W / 2} cy={H / 2} rx={W / 2 - 1} ry={H / 2 - 1} />
        </clipPath>
      </defs>
      <ellipse cx={W / 2} cy={H / 2} rx={W / 2 - 1} ry={H / 2 - 1} fill="rgba(8,10,20,0.7)" stroke="rgba(191,165,122,0.25)" />
      <g clipPath="url(#sky)" stroke="rgba(191,165,122,0.08)">
        {[1, 2, 3].map((i) => (
          <line key={`h${i}`} x1={0} x2={W} y1={(H / 4) * i} y2={(H / 4) * i} />
        ))}
        {[1, 2, 3, 4, 5].map((i) => (
          <line key={`v${i}`} y1={0} y2={H} x1={(W / 6) * i} x2={(W / 6) * i} />
        ))}
        {match && (
          <line
            x1={px(match.a).x}
            y1={px(match.a).y}
            x2={px(match.b).x}
            y2={px(match.b).y}
            stroke="#bfa57a"
            strokeWidth={1.2}
            strokeDasharray="3 2"
          />
        )}
        {alerts.map((a, i) => {
          const p = px(a);
          return (
            <circle key={a.id} cx={p.x} cy={p.y} r={i === 0 ? 3.5 : 2.5} fill={KINDS[a.kind].color} opacity={1 - i * 0.13}>
              {i === 0 && <animate attributeName="r" values="3;6;3" dur="1.8s" repeatCount="indefinite" />}
            </circle>
          );
        })}
      </g>
    </svg>
  );
}
