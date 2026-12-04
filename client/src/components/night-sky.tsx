import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useAnimatedCanvas } from "@/hooks/use-animated-canvas";

interface Star {
  x: number;
  y: number;
  r: number;
  base: number;
  speed: number;
  phase: number;
  warm: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
}

interface Burst {
  x: number;
  y: number;
  t: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * A quiet night sky over the painting: twinkling stars that drift with the
 * scroll, an occasional shooting star, and now and then a brief flash that
 * fades like a transient on a telescope's alert feed.
 */
export function NightSky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useAnimatedCanvas(
    ref,
    (ctx, w, h) => {
      const count = Math.round(Math.min(380, (w * h) / 3600));
      const stars: Star[] = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.88 ? rand(0.5, 1) : rand(1.1, 1.7),
        base: rand(0.4, 0.95),
        speed: rand(0.4, 1.4),
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.25,
      }));
      const meteors: Meteor[] = [];
      const bursts: Burst[] = [];
      let nextMeteor = rand(2, 5);
      let nextBurst = rand(8, 14);

      // Stars fade towards the bottom, where the painting turns to sea.
      const horizon = (y: number) => Math.max(0, 1 - Math.pow(y / h, 1.6) * 0.9);

      const drawStars = (t: number, shift: number) => {
        for (const s of stars) {
          const y = (((s.y - shift) % h) + h) % h;
          const tw = reduced ? 1 : 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
          const a = s.base * tw * horizon(y);
          if (a < 0.02) continue;
          ctx.fillStyle = s.warm ? `rgba(240, 214, 170, ${a})` : `rgba(226, 230, 240, ${a})`;
          if (s.r > 1) {
            ctx.beginPath();
            ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(s.x, y, s.r * 1.6, s.r * 1.6);
          }
        }
      };

      return {
        frame: (time, dt) => {
          const t = time / 1000;
          const shift = window.scrollY * 0.04;
          ctx.clearRect(0, 0, w, h);
          drawStars(t, shift);
          if (reduced) return;

          // Shooting stars, mostly in the upper sky.
          nextMeteor -= dt;
          if (nextMeteor <= 0) {
            const angle = rand(0.35, 0.6);
            const speed = rand(520, 760);
            const dir = Math.random() < 0.5 ? 1 : -1;
            meteors.push({
              x: rand(w * 0.1, w * 0.9),
              y: rand(h * 0.02, h * 0.35),
              vx: Math.cos(angle) * speed * dir,
              vy: Math.sin(angle) * speed,
              life: 0,
              max: rand(0.6, 1.0),
            });
            nextMeteor = rand(4, 9);
          }
          for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i];
            m.life += dt;
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            const k = m.life / m.max;
            if (k >= 1) {
              meteors.splice(i, 1);
              continue;
            }
            const fade = Math.sin(k * Math.PI);
            const tail = 0.12;
            const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
            g.addColorStop(0, `rgba(245, 238, 225, ${0.75 * fade})`);
            g.addColorStop(1, "rgba(245, 238, 225, 0)");
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail);
            ctx.stroke();
          }

          // A rare transient: a point brightens, rings out and fades.
          nextBurst -= dt;
          if (nextBurst <= 0) {
            bursts.push({ x: rand(w * 0.05, w * 0.95), y: rand(h * 0.05, h * 0.5), t: 0 });
            nextBurst = rand(14, 24);
          }
          for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i];
            b.t += dt;
            const dur = 3.2;
            if (b.t >= dur) {
              bursts.splice(i, 1);
              continue;
            }
            const k = b.t / dur;
            const glow = k < 0.12 ? k / 0.12 : Math.pow(1 - (k - 0.12) / 0.88, 2);
            const halo = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 14);
            halo.addColorStop(0, `rgba(250, 240, 220, ${0.8 * glow})`);
            halo.addColorStop(1, "rgba(250, 240, 220, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(191, 165, 122, ${0.35 * (1 - k)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 6 + k * 46, 0, Math.PI * 2);
            ctx.stroke();
          }
        },
      };
    },
    { animate: !reduced, deps: [reduced] },
  );

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 -z-[5] h-screen w-screen" aria-hidden />;
}
