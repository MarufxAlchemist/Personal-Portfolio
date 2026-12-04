import { useRef } from "react";
import type { MotionValue } from "framer-motion";
import { useAnimatedCanvas } from "@/hooks/use-animated-canvas";

/**
 * A gold band rendered in 3D on a 2D canvas: a domed outer face, a flat inner
 * face and a glowing inscription on both, shaded like polished metal. The
 * scroll position spins it about the vertical axis, one full turn.
 */

type V3 = [number, number, number];

const SLICES = 168;
const R = 1; // centre radius
const WIDTH = 0.64; // along the ring's axis
const THICK = 0.2;
const DOME = 0.09;
const OUTER_SEGS = 12;
const INSCRIPTION = "every branch · every path · every outcome · one timeline · ";

// Cross-section, traversed so the outward normal is (n_a, n_d) = (-dd, da).
const PROFILE: { a: number; d: number }[] = (() => {
  const pts: { a: number; d: number }[] = [];
  const N = OUTER_SEGS;
  for (let i = 0; i <= N; i++) {
    const s = -1 + (2 * i) / N;
    pts.push({ a: (s * WIDTH) / 2, d: THICK / 2 + DOME * (1 - s * s) });
  }
  pts.push({ a: WIDTH / 2 + 0.018, d: 0.02 });
  pts.push({ a: WIDTH / 2 - 0.02, d: -THICK / 2 });
  pts.push({ a: WIDTH / 6, d: -THICK / 2 - 0.004 });
  pts.push({ a: -WIDTH / 6, d: -THICK / 2 - 0.004 });
  pts.push({ a: -WIDTH / 2 + 0.02, d: -THICK / 2 });
  pts.push({ a: -WIDTH / 2 - 0.018, d: 0.02 });
  return pts;
})();
const SEGS = PROFILE.length; // closed loop
const INNER_FIRST = OUTER_SEGS + 2; // the three segments after the rim are the inner face

const GOLD: V3 = [0.86, 0.64, 0.26];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function rotation(phi: number) {
  // World = Ry(phi) · Rz(roll) · Rx(tilt): a tilted ring spinning about the vertical.
  const tilt = -0.78;
  const roll = 0.5;
  const cx = Math.cos(tilt), sx = Math.sin(tilt);
  const cz = Math.cos(roll), sz = Math.sin(roll);
  const cy = Math.cos(phi), sy = Math.sin(phi);
  return (v: V3): V3 => {
    // Rx
    let x = v[0];
    let y = v[1] * cx - v[2] * sx;
    let z = v[1] * sx + v[2] * cx;
    // Rz
    const x2 = x * cz - y * sz;
    const y2 = x * sz + y * cz;
    x = x2;
    y = y2;
    // Ry
    const x3 = x * cy + z * sy;
    const z3 = -x * sy + z * cy;
    return [x3, y, z3];
  };
}

interface Dot {
  slice: number;
  seg: number;
  theta: number;
  a: number;
  d: number;
  inner: boolean;
}

/** Turns the inscription into points on the outer and inner faces. */
function sampleInscription(): Dot[] {
  const texW = 1500;
  const texH = 40;
  const c = document.createElement("canvas");
  c.width = texW;
  c.height = texH;
  const g = c.getContext("2d");
  if (!g) return [];
  g.fillStyle = "#fff";
  g.textBaseline = "middle";
  g.font = "italic 400 30px Fraunces, Georgia, serif";
  // Fit a whole number of repeats around the band.
  const unit = g.measureText(INSCRIPTION).width;
  const reps = Math.max(1, Math.round(texW / unit));
  g.save();
  g.scale(texW / (unit * reps), 1);
  g.fillText(INSCRIPTION.repeat(reps), 0, texH / 2 + 1);
  g.restore();
  const data = g.getImageData(0, 0, texW, texH).data;

  const dots: Dot[] = [];
  const step = 1.5;
  for (let y = 0; y < texH; y += step) {
    for (let x = 0; x < texW; x += step) {
      if (data[(Math.floor(y) * texW + Math.floor(x)) * 4 + 3] < 110) continue;
      const u = x / texW;
      const v = (y / texH) * 2 - 1; // -1..1 across the band
      const theta = -u * Math.PI * 2;
      const slice = ((Math.floor(((theta / (Math.PI * 2)) % 1 + 1) * SLICES) % SLICES) + SLICES) % SLICES;
      // Outer face
      const ao = -v * WIDTH * 0.3;
      const so = ao / (WIDTH / 2);
      const segO = Math.min(OUTER_SEGS - 1, Math.max(0, Math.floor(((so + 1) / 2) * OUTER_SEGS)));
      dots.push({ slice, seg: segO, theta, a: ao, d: THICK / 2 + DOME * (1 - so * so) + 0.004, inner: false });
      // Inner face (mirrored so it reads from inside the ring)
      const ai = v * WIDTH * 0.3;
      const segI = ai > WIDTH / 6 ? INNER_FIRST - 0 : ai < -WIDTH / 6 ? INNER_FIRST + 2 : INNER_FIRST + 1;
      dots.push({ slice, seg: segI, theta: -theta, a: ai, d: -THICK / 2 - 0.01, inner: true });
    }
  }
  // Re-slice the inner dots for their mirrored angle.
  for (const d of dots) {
    if (!d.inner) continue;
    const t = ((d.theta / (Math.PI * 2)) % 1 + 1) % 1;
    d.slice = Math.floor(t * SLICES) % SLICES;
  }
  return dots;
}

export function Ring3D({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useAnimatedCanvas(ref, (ctx, w, h) => ringRenderer(ctx, w, h, progress), { deps: [progress] });
  return <canvas ref={ref} className={className} role="img" aria-label="A gold ring with a glowing inscription, turning as you scroll" />;
}

/** The drawing loop, kept separate from React so it can be timed on its own. */
export function ringRenderer(ctx: CanvasRenderingContext2D, w: number, h: number, progress: { get(): number }) {
      let dots = sampleInscription();
      let dirty = true;
      document.fonts?.ready.then(() => {
        dots = sampleInscription();
        dirty = true;
      });

      const cam = 6;
      const f = (Math.min(w, h) * 0.47 * cam) / 1.3;
      const cxs = w / 2;
      const cys = h / 2;
      const L = norm([-0.45, 0.75, 0.55]);

      // Group dots per quad once.
      const quadCount = SLICES * SEGS;
      let byQuad: number[][] = [];
      const groupDots = () => {
        byQuad = Array.from({ length: quadCount }, () => []);
        dots.forEach((d, i) => byQuad[d.slice * SEGS + d.seg].push(i));
      };
      groupDots();
      let groupedFor = dots;

      const pos = new Float32Array(SLICES * SEGS * 3);
      const nrm = new Float32Array(SLICES * SEGS * 3);
      const order: { i: number; z: number }[] = Array.from({ length: quadCount }, (_, i) => ({ i, z: 0 }));
      const sx = new Float32Array(SLICES * SEGS);
      const sy = new Float32Array(SLICES * SEGS);
      const pz = new Float32Array(SLICES * SEGS);

      let phi = progress.get() * Math.PI * 2;
      let drawnPhi = NaN;

      const project = (p: V3): [number, number] => {
        const k = f / (cam - p[2]);
        return [cxs + p[0] * k, cys - p[1] * k];
      };

      const draw = () => {
        if (groupedFor !== dots) {
          groupDots();
          groupedFor = dots;
        }
        const rot = rotation(phi);
        // Vertices: every profile point on every slice.
        for (let s = 0; s < SLICES; s++) {
          const t = (s / SLICES) * Math.PI * 2;
          const ux = Math.cos(t);
          const uy = Math.sin(t);
          for (let j = 0; j < SEGS; j++) {
            const p = PROFILE[j];
            const r = R + p.d;
            const v = rot([r * ux, r * uy, p.a]);
            const idx = s * SEGS + j;
            const [px, py] = project(v);
            sx[idx] = px;
            sy[idx] = py;
            pz[idx] = v[2];
            pos[idx * 3] = v[0];
            pos[idx * 3 + 1] = v[1];
            pos[idx * 3 + 2] = v[2];
            // Segment normal (from point j to j+1), centred between slices s and s+1.
            const q = PROFILE[(j + 1) % SEGS];
            const da = q.a - p.a;
            const dd = q.d - p.d;
            const len = Math.hypot(da, dd) || 1;
            const na = -dd / len;
            const nd = da / len;
            const tm = t + Math.PI / SLICES;
            const n = rot([nd * Math.cos(tm), nd * Math.sin(tm), na]);
            nrm[idx * 3] = n[0];
            nrm[idx * 3 + 1] = n[1];
            nrm[idx * 3 + 2] = n[2];
          }
        }

        for (let s = 0; s < SLICES; s++) {
          const s2 = (s + 1) % SLICES;
          for (let j = 0; j < SEGS; j++) {
            const j2 = (j + 1) % SEGS;
            const o = order[s * SEGS + j];
            o.i = s * SEGS + j;
            o.z = (pz[s * SEGS + j] + pz[s * SEGS + j2] + pz[s2 * SEGS + j] + pz[s2 * SEGS + j2]) / 4;
          }
        }
        order.sort((a, b) => a.z - b.z);

        ctx.clearRect(0, 0, w, h);
        ctx.lineJoin = "round";

        for (const o of order) {
          const q = o.i;
          const s = Math.floor(q / SEGS);
          const j = q % SEGS;
          const s2 = (s + 1) % SLICES;
          const j2 = (j + 1) % SEGS;
          const a = s * SEGS + j;
          const b = s * SEGS + j2;
          const c = s2 * SEGS + j2;
          const d = s2 * SEGS + j;

          const nx = nrm[a * 3], ny = nrm[a * 3 + 1], nz = nrm[a * 3 + 2];
          const mx = (pos[a * 3] + pos[c * 3]) / 2;
          const my = (pos[a * 3 + 1] + pos[c * 3 + 1]) / 2;
          const mz = (pos[a * 3 + 2] + pos[c * 3 + 2]) / 2;
          let vx = -mx, vy = -my, vz = cam - mz;
          const vl = Math.hypot(vx, vy, vz);
          vx /= vl; vy /= vl; vz /= vl;
          const ndv = nx * vx + ny * vy + nz * vz;
          if (ndv <= 0) continue; // facing away

          const inner = j >= INNER_FIRST && j <= INNER_FIRST + 2;
          const col = shade(nx, ny, nz, vx, vy, vz, ndv, L, inner);
          ctx.fillStyle = col;
          ctx.strokeStyle = col;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(sx[a], sy[a]);
          ctx.lineTo(sx[b], sy[b]);
          ctx.lineTo(sx[c], sy[c]);
          ctx.lineTo(sx[d], sy[d]);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // The inscription that sits on this patch of metal.
          const list = byQuad[q];
          if (list.length) {
            const glow = inner ? 1 : 0.55 + 0.45 * ndv;
            ctx.fillStyle = `rgba(255, ${inner ? 150 : 175}, ${inner ? 50 : 80}, ${0.9 * glow})`;
            for (const di of list) {
              const dt = dots[di];
              const r = R + dt.d;
              const p = rot([r * Math.cos(dt.theta), r * Math.sin(dt.theta), dt.a]);
              const [px, py] = project(p);
              const size = (f / (cam - p[2])) * 0.0085;
              ctx.fillRect(px - size / 2, py - size / 2, size, size);
            }
          }
        }
        drawnPhi = phi;
      };

      return {
        frame: () => {
          const target = progress.get() * Math.PI * 2;
          phi += (target - phi) * 0.14;
          if (Math.abs(target - phi) < 0.0005) phi = target;
          if (dirty || Math.abs(phi - drawnPhi) > 0.0008) {
            dirty = false;
            draw();
          }
        },
      };
}

function norm(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

/** Polished gold: a soft studio environment, a key light and a sharp highlight. */
function shade(nx: number, ny: number, nz: number, vx: number, vy: number, vz: number, ndv: number, L: V3, inner: boolean) {
  // Reflection of the view ray.
  const rx = 2 * ndv * nx - vx;
  const ry = 2 * ndv * ny - vy;
  const rz = 2 * ndv * nz - vz;
  const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
  const spec = Math.pow(Math.max(0, rx * L[0] + ry * L[1] + rz * L[2]), 48);
  // A dark studio with a few bright sources gives polished metal its contrast.
  const sky = smooth(0.05, 0.95, ry);
  const softbox = Math.exp(-((rx + 0.35) ** 2 + (ry - 0.5) ** 2) / 0.035);
  const streak = Math.exp(-((ry - 0.12) ** 2) / 0.004) * 0.55;
  const rim = Math.exp(-((rx - 0.65) ** 2 + (ry + 0.05) ** 2) / 0.025);
  const floor = smooth(0.1, -0.7, ry) * 0.18;
  const env = 0.03 + 0.4 * sky * sky + 1.4 * softbox + streak + 0.8 * rim + floor;
  const fres = 0.8 + 0.2 * Math.pow(1 - ndv, 3);
  const k = (0.05 + 0.22 * diff + 1.05 * env) * fres;
  let r = GOLD[0] * k + spec;
  let g = GOLD[1] * k + spec * 0.92;
  let b = GOLD[2] * k + spec * 0.75;
  if (inner) {
    // Warm glow inside the band.
    r += 0.3;
    g += 0.1;
  }
  // Soft shoulder instead of hard clipping.
  const c = (x: number) => Math.round((1 - Math.exp(-Math.max(0, x) * 1.5)) * 255);
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}
