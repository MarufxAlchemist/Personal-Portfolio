import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useAnimatedCanvas } from "@/hooks/use-animated-canvas";
import { createStandoff, drawStandoff } from "./horizon-standoff";

/**
 * A wordless interlude on the home page: a dark-sailed galleon crossing a
 * moonlit sea, and in front of it a staff-bearer holding a stone bridge
 * against a horned creature of fire. Original designs.
 */

const hash = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

export function HorizonScene() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useAnimatedCanvas(ref, (ctx, w, h) => horizonRenderer(ctx, w, h, !!reduced), {
    animate: !reduced,
    deps: [reduced],
  });

  return (
    <canvas
      ref={ref}
      className="pointer-events-none block h-full w-full [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]"
      aria-hidden
    />
  );
}

/** The scene's drawing loop, kept separate from React so it can be timed on its own. */
export function horizonRenderer(ctx: CanvasRenderingContext2D, w: number, h: number, reduced: boolean) {
      const standoff = createStandoff();
      const narrow = w < 768;
      const horizon = h * 0.6;
      const shipScale = Math.min(0.75, (h * 0.3) / 210);
      const sceneScale = Math.min(1.25, (h * (narrow ? 0.42 : 0.6)) / 240);
      const lane = w * 1.4;
      const shipSpeed = Math.max(14, w / 70);
      const start = w * 0.75;

      const frame = (time: number, dt: number) => {
        const t = time / 1000;
        ctx.clearRect(0, 0, w, h);

        // --- Far sea and the galleon on it -------------------------------
        const sea = ctx.createLinearGradient(0, horizon, 0, h);
        sea.addColorStop(0, "rgba(40, 36, 32, 0.3)");
        sea.addColorStop(1, "rgba(13, 12, 11, 0)");
        ctx.fillStyle = sea;
        ctx.fillRect(0, horizon, w, h - horizon);
        ctx.strokeStyle = "rgba(214, 176, 120, 0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, horizon);
        ctx.lineTo(w, horizon);
        ctx.stroke();
        // Moonlight glints on the water.
        for (let i = 0; i < 26; i++) {
          const gx = (hash(i) * w + t * (6 + hash(i + 9) * 8)) % w;
          const gy = horizon + 6 + hash(i + 3) * (h - horizon) * 0.7;
          const a = 0.08 + 0.1 * Math.sin(t * 1.5 + i);
          ctx.fillStyle = `rgba(220, 205, 180, ${Math.max(0, a)})`;
          ctx.fillRect(gx, gy, 10 + hash(i + 5) * 22, 1);
        }

        const sx = ((start + t * shipSpeed) % lane) - w * 0.2;
        const sy = horizon + 4 + Math.sin(t * 0.9) * 2;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(Math.sin(t * 0.7) * 0.025);
        ctx.scale(shipScale, shipScale);
        drawShip(ctx, t);
        ctx.restore();
        drawWake(ctx, sx, sy, shipScale, t);

        // --- The bridge standoff, in the foreground ----------------------
        ctx.save();
        ctx.translate(narrow ? w * 0.5 : w * 0.3, h * 0.84);
        ctx.scale(sceneScale, sceneScale);
        drawStandoff(ctx, t, dt, standoff);
        ctx.restore();
      };

      if (reduced) {
        // A still frame: let the fire build up for a moment, then draw once.
        return {
          frame: () => {
            for (let i = 0; i < 40; i++) frame(6700 + i * 16, 0.016);
          },
        };
      }
      return { frame };
}

/* ------------------------------------------------------------------------ */
/* Galleon: bow points to +x, waterline at y = 0.                            */
/* ------------------------------------------------------------------------ */

const HULL = "#070605";
const SAIL = "rgba(44, 40, 35, 0.95)";
const RIM = "rgba(214, 176, 120, 0.4)";

function drawShip(ctx: CanvasRenderingContext2D, t: number) {
  const masts = [
    { x: -62, h: 150, w: 26 },
    { x: -2, h: 184, w: 34 },
    { x: 58, h: 160, w: 30 },
  ];

  // Rigging behind everything.
  ctx.strokeStyle = "rgba(200, 180, 150, 0.16)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (const m of masts) {
    const top = -26 - m.h;
    ctx.moveTo(m.x, top);
    ctx.lineTo(m.x - 52, -30);
    ctx.moveTo(m.x, top);
    ctx.lineTo(m.x + 52, -26);
  }
  ctx.moveTo(masts[2].x, -26 - masts[2].h);
  ctx.lineTo(166, -70);
  ctx.stroke();

  // Masts.
  ctx.strokeStyle = HULL;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (const m of masts) {
    ctx.moveTo(m.x, -24);
    ctx.lineTo(m.x, -26 - m.h);
  }
  ctx.moveTo(110, -40);
  ctx.lineTo(166, -70); // bowsprit
  ctx.stroke();

  // Square sails in three tiers, billowed and torn along the foot.
  masts.forEach((m, mi) => {
    const tierH = (m.h - 44) / 3;
    for (let k = 0; k < 3; k++) {
      const top = -26 - m.h + 22 + k * tierH;
      const foot = top + tierH - 6;
      const half = m.w + k * 6;
      const billow = 7 + Math.sin(t * 1.3 + mi + k) * 1.5;
      const g = ctx.createLinearGradient(m.x - half, 0, m.x + half, 0);
      g.addColorStop(0, "rgba(70, 63, 54, 0.95)");
      g.addColorStop(1, SAIL);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(m.x - half * 0.86, top);
      ctx.lineTo(m.x + half * 0.86, top);
      ctx.quadraticCurveTo(m.x + half + billow, (top + foot) / 2, m.x + half, foot);
      // Tattered foot, right to left.
      const teeth = 7;
      for (let i = 1; i <= teeth; i++) {
        const x = m.x + half - (2 * half * i) / teeth;
        const cut = hash(mi * 31 + k * 7 + i) * 9;
        ctx.lineTo(x + (2 * half) / teeth / 2, foot - cut);
        ctx.lineTo(x, foot - hash(mi * 13 + k * 5 + i) * 3);
      }
      ctx.quadraticCurveTo(m.x - half - billow * 0.4, (top + foot) / 2, m.x - half * 0.86, top);
      ctx.fill();
      // Yard.
      ctx.strokeStyle = HULL;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(m.x - half - 4, top);
      ctx.lineTo(m.x + half + 4, top);
      ctx.stroke();
    }
  });

  // Jibs between bowsprit and foremast.
  ctx.fillStyle = SAIL;
  ctx.beginPath();
  ctx.moveTo(150, -62);
  ctx.lineTo(62, -150);
  ctx.quadraticCurveTo(92, -95, 112, -48);
  ctx.closePath();
  ctx.fill();

  // Hull with a raised stern castle.
  ctx.fillStyle = HULL;
  ctx.beginPath();
  ctx.moveTo(-118, -6);
  ctx.lineTo(-126, -48);
  ctx.lineTo(-80, -46);
  ctx.lineTo(-74, -28);
  ctx.lineTo(62, -24);
  ctx.quadraticCurveTo(96, -26, 112, -42);
  ctx.lineTo(117, -37);
  ctx.quadraticCurveTo(104, -4, 70, 10);
  ctx.lineTo(-96, 10);
  ctx.quadraticCurveTo(-112, 6, -118, -6);
  ctx.closePath();
  ctx.fill();
  // Moonlit edge along the rail.
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-126, -48);
  ctx.lineTo(-80, -46);
  ctx.lineTo(-74, -28);
  ctx.lineTo(62, -24);
  ctx.quadraticCurveTo(96, -26, 112, -42);
  ctx.stroke();

  // Stern windows and a row of dim gun ports.
  ctx.fillStyle = "rgba(255, 170, 80, 0.55)";
  for (let i = 0; i < 3; i++) ctx.fillRect(-120 + i * 9, -40, 5, 6);
  ctx.fillStyle = "rgba(255, 170, 80, 0.16)";
  for (let i = 0; i < 9; i++) ctx.fillRect(-60 + i * 15, -16, 5, 4);

  // Stern lantern.
  const flick = 0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.3);
  const lg = ctx.createRadialGradient(-128, -60, 0, -128, -60, 26);
  lg.addColorStop(0, `rgba(255, 190, 110, ${0.7 * flick})`);
  lg.addColorStop(1, "rgba(255, 150, 60, 0)");
  ctx.fillStyle = lg;
  ctx.fillRect(-154, -86, 52, 52);
  ctx.strokeStyle = HULL;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-122, -48);
  ctx.lineTo(-128, -58);
  ctx.stroke();

  // Pennant on the mainmast.
  const top = -26 - masts[1].h;
  ctx.fillStyle = "rgba(120, 30, 26, 0.85)";
  ctx.beginPath();
  ctx.moveTo(-2, top);
  for (let i = 0; i <= 8; i++) {
    const x = -2 - i * 5;
    ctx.lineTo(x, top + 2 + Math.sin(t * 4 + i * 0.8) * 2.2 - i * 0.3);
  }
  for (let i = 8; i >= 0; i--) {
    const x = -2 - i * 5;
    ctx.lineTo(x, top + 8 - i * 0.6 + Math.sin(t * 4 + i * 0.8) * 2.2);
  }
  ctx.closePath();
  ctx.fill();
}

function drawWake(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number) {
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const a = 0.22 * (1 - i / 6);
    ctx.strokeStyle = `rgba(210, 200, 180, ${a})`;
    const off = ((t * 18 + i * 14) % 84) * s;
    ctx.beginPath();
    ctx.moveTo(x - 110 * s - off, y + 6 * s + i * 1.5);
    ctx.lineTo(x - 110 * s - off - 16 * s, y + 6 * s + i * 1.5);
    ctx.stroke();
  }
  // A faint shimmer under the hull.
  ctx.strokeStyle = "rgba(214, 176, 120, 0.12)";
  ctx.beginPath();
  ctx.moveTo(x - 100 * s, y + 13 * s);
  ctx.lineTo(x + 80 * s, y + 13 * s);
  ctx.stroke();
}

