/**
 * The bridge standoff: a hooded staff-bearer holds a thin stone bridge
 * against a horned creature wreathed in fire. Deck at y = 0, creature on the
 * left, bearer on the right. Original design; drawn in scene units.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  max: number;
}

export interface StandoffState {
  embers: Particle[];
  flames: Particle[];
  sprites: HTMLCanvasElement[];
}

const CYCLE = 11; // seconds per lash-and-block loop
const MAX_FLAMES = 320;

/** Soft round glows in three temperatures, drawn once and reused as fire particles. */
function makeSprite(inner: string, mid: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.45, mid);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  return c;
}

export function createStandoff(): StandoffState {
  return {
    embers: [],
    flames: [],
    sprites: [
      makeSprite("rgba(255, 236, 170, 1)", "rgba(255, 170, 60, 0.55)"), // young: yellow-white
      makeSprite("rgba(255, 160, 60, 0.95)", "rgba(240, 90, 20, 0.45)"), // orange
      makeSprite("rgba(200, 60, 20, 0.7)", "rgba(120, 30, 10, 0.3)"), // old: deep red
    ],
  };
}

// Where flames leave the creature's body (before breathing offset).
const EMITTERS: [number, number][] = [
  [-200, -122], [-201, -136], [-199, -150], [-193, -161], [-183, -169], [-171, -175],
  [-160, -198], [-152, -204], [-142, -203], [-134, -196], [-128, -176], [-118, -166], [-108, -154],
  [-96, -170], [-84, -184], [-72, -198],
];

const VEINS: [number, number][][] = [
  [[-176, -150], [-166, -132], [-158, -136], [-150, -112], [-140, -104]],
  [[-188, -118], [-178, -98], [-170, -80], [-172, -66]],
  [[-132, -156], [-128, -138], [-120, -126]],
  [[-150, -92], [-146, -74], [-150, -58]],
];

export function drawStandoff(ctx: CanvasRenderingContext2D, t: number, dt: number, s: StandoffState) {
  const phase = t % CYCLE;
  // The lash travels between 6.6 s and 7.6 s; the staff answers as it lands.
  const lash = phase > 6.6 && phase < 7.6 ? Math.sin((phase - 6.6) * Math.PI) : 0;
  const flare = phase > 7.25 && phase < 8.9 ? 1 - (phase - 7.25) / 1.65 : 0;
  const breathe = Math.sin(t * 1.1) * 2;

  // Fire glowing up from the chasm.
  const heat = 0.17 + 0.05 * Math.sin(t * 1.7) + 0.1 * lash;
  const chasm = ctx.createRadialGradient(-120, 160, 0, -120, 160, 320);
  chasm.addColorStop(0, `rgba(255, 110, 30, ${heat})`);
  chasm.addColorStop(1, "rgba(255, 80, 20, 0)");
  ctx.fillStyle = chasm;
  ctx.fillRect(-460, -200, 920, 400);

  updateParticles(s, dt, breathe, lash);

  // Embers rising out of the depths, behind the bridge.
  ctx.globalCompositeOperation = "lighter";
  for (const e of s.embers) {
    const k = e.life / e.max;
    ctx.fillStyle = `rgba(255, ${140 + Math.round(60 * (1 - k))}, 60, ${0.7 * Math.sin(k * Math.PI)})`;
    ctx.fillRect(e.x, e.y, 2, 2);
  }
  ctx.globalCompositeOperation = "source-over";

  drawBridge(ctx, heat);
  drawCreature(ctx, t, breathe, lash);
  drawFlames(ctx, s);
  drawWhip(ctx, t, breathe, lash);
  drawBearer(ctx, t, flare);
}

function updateParticles(s: StandoffState, dt: number, breathe: number, lash: number) {
  if (dt <= 0) return;
  // Flames: emitted along the creature's outline, swept back and up.
  const emit = Math.round((7 + lash * 6) * Math.min(2, dt * 60));
  for (let i = 0; i < emit && s.flames.length < MAX_FLAMES; i++) {
    const [ex, ey] = EMITTERS[Math.floor(Math.random() * EMITTERS.length)];
    s.flames.push({
      x: ex + (Math.random() - 0.5) * 8,
      y: ey + breathe + (Math.random() - 0.5) * 6,
      vx: -18 - Math.random() * 30,
      vy: -38 - Math.random() * 46,
      size: 9 + Math.random() * 11,
      life: 0,
      max: 0.55 + Math.random() * 0.6,
    });
  }
  for (let i = s.flames.length - 1; i >= 0; i--) {
    const f = s.flames[i];
    f.life += dt;
    if (f.life >= f.max) {
      s.flames.splice(i, 1);
      continue;
    }
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vy -= 30 * dt; // buoyancy
    f.size *= 1 - 0.5 * dt;
  }

  if (Math.random() < 0.5) {
    s.embers.push({ x: -320 + Math.random() * 520, y: 120 + Math.random() * 40, vx: (Math.random() - 0.5) * 10, vy: -(20 + Math.random() * 30), size: 2, life: 0, max: 3 + Math.random() * 3 });
  }
  for (let i = s.embers.length - 1; i >= 0; i--) {
    const e = s.embers[i];
    e.life += dt;
    if (e.life >= e.max) {
      s.embers.splice(i, 1);
      continue;
    }
    e.x += (e.vx + Math.sin(e.life * 2 + i) * 6) * dt;
    e.y += e.vy * dt;
  }
}

function drawBridge(ctx: CanvasRenderingContext2D, heat: number) {
  ctx.fillStyle = "#0b0908";
  ctx.beginPath();
  ctx.moveTo(-340, 0);
  ctx.lineTo(340, 0);
  ctx.lineTo(340, 9);
  ctx.quadraticCurveTo(0, 36, -340, 9);
  ctx.closePath();
  ctx.fill();
  // Underside lit by the fire, deck edge catching a little light.
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = `rgba(255, 120, 40, ${0.25 + heat})`;
  ctx.beginPath();
  ctx.moveTo(340, 9);
  ctx.quadraticCurveTo(0, 36, -340, 9);
  ctx.stroke();
  ctx.strokeStyle = "rgba(214, 176, 120, 0.18)";
  ctx.beginPath();
  ctx.moveTo(-340, 0);
  ctx.lineTo(340, 0);
  ctx.stroke();
}

function drawCreature(ctx: CanvasRenderingContext2D, t: number, b: number, lash: number) {
  // Inner fire showing through the chest.
  const core = ctx.createRadialGradient(-152, -118 + b, 0, -152, -118 + b, 80);
  core.addColorStop(0, `rgba(255, 120, 40, ${0.3 + 0.15 * lash})`);
  core.addColorStop(1, "rgba(255, 80, 20, 0)");
  ctx.fillStyle = core;
  ctx.fillRect(-240, -210, 180, 180);

  ctx.save();
  ctx.shadowColor = "rgba(255, 90, 25, 0.6)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#0d0503";
  ctx.beginPath();
  ctx.moveTo(-184, 0);
  ctx.bezierCurveTo(-186, -30, -172, -50, -178, -70); // back leg
  ctx.bezierCurveTo(-200, -96, -204, -130 + b, -196, -150 + b); // haunch to back
  ctx.bezierCurveTo(-188, -168 + b, -170, -174 + b, -156, -176 + b); // shoulders
  ctx.bezierCurveTo(-136, -178 + b, -118, -166 + b, -108, -152 + b); // front shoulder
  ctx.bezierCurveTo(-98, -166 + b, -88, -180 + b, -74, -196 + b); // raised upper arm
  ctx.bezierCurveTo(-68, -204 + b, -56, -200 + b, -58, -190 + b); // fist
  ctx.bezierCurveTo(-66, -176 + b, -84, -150 + b, -100, -128 + b); // forearm
  ctx.bezierCurveTo(-110, -112, -120, -90, -118, -66); // chest to belly
  ctx.bezierCurveTo(-116, -40, -108, -18, -110, 0); // front leg
  ctx.lineTo(-134, 0);
  ctx.bezierCurveTo(-138, -24, -144, -40, -148, -52);
  ctx.bezierCurveTo(-152, -36, -158, -18, -160, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-146, -190 + b, 13, 15, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Glowing cracks across the body, flickering.
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  VEINS.forEach((vein, i) => {
    const a = 0.35 + 0.25 * Math.sin(t * 3 + i * 1.7) + 0.3 * lash;
    ctx.strokeStyle = `rgba(255, 140, 50, ${a})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    vein.forEach(([x, y], j) => (j ? ctx.lineTo(x, y + b) : ctx.moveTo(x, y + b)));
    ctx.stroke();
  });
  ctx.globalCompositeOperation = "source-over";

  // Two heavy horns sweeping up and back, tapering to a point, with a hot rim.
  const horns: { base: [number, number]; c1: [number, number]; c2: [number, number]; tip: [number, number] }[] = [
    { base: [-154, -198], c1: [-168, -222], c2: [-190, -228], tip: [-204, -214] }, // far horn
    { base: [-140, -200], c1: [-138, -230], c2: [-160, -246], tip: [-178, -240] }, // near horn
  ];
  for (const h of horns) {
    const [bx, by] = h.base;
    ctx.beginPath();
    ctx.moveTo(bx - 5, by + b);
    ctx.bezierCurveTo(h.c1[0] - 5, h.c1[1] + b, h.c2[0], h.c2[1] + b + 4, h.tip[0], h.tip[1] + b);
    ctx.bezierCurveTo(h.c2[0] + 2, h.c2[1] + b - 4, h.c1[0] + 7, h.c1[1] + b, bx + 6, by + b);
    ctx.closePath();
    ctx.fillStyle = "#150805";
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255, 150, 60, 0.55)";
    ctx.stroke();
  }

  // Eyes.
  ctx.fillStyle = "rgba(255, 225, 150, 0.95)";
  ctx.fillRect(-143, -192 + b, 3.5, 2);
  ctx.fillRect(-136, -192 + b, 3.5, 2);
}

function drawFlames(ctx: CanvasRenderingContext2D, s: StandoffState) {
  ctx.globalCompositeOperation = "lighter";
  for (const f of s.flames) {
    const k = f.life / f.max;
    const sprite = s.sprites[k < 0.25 ? 0 : k < 0.6 ? 1 : 2];
    ctx.globalAlpha = Math.min(1, (1 - k) * 1.1) * 0.75;
    const r = f.size * (0.6 + k * 0.6);
    ctx.drawImage(sprite, f.x - r, f.y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

function drawWhip(ctx: CanvasRenderingContext2D, t: number, b: number, lash: number) {
  const hx = -62;
  const hy = -198 + b;
  const restX = -14 + Math.sin(t * 1.4) * 14;
  const restY = -58 + Math.cos(t * 1.1) * 10;
  // On the lash the tip cracks against the light in front of the bearer.
  const tipX = restX + (92 - restX) * lash;
  const tipY = restY + (-92 - restY) * lash;
  const cx = hx + 44 + lash * 60;
  const cy = hy - 54 + lash * 6;
  ctx.globalCompositeOperation = "lighter";
  for (const [width, color] of [
    [6, "rgba(255, 90, 20, 0.3)"],
    [1.8, "rgba(255, 205, 120, 0.9)"],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo(cx, cy, tipX, tipY);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
}

function drawBearer(ctx: CanvasRenderingContext2D, t: number, flare: number) {
  ctx.save();
  ctx.translate(156, 0);
  ctx.scale(1.35, 1.35);
  const sway = Math.sin(t * 2.2) * 2;

  // Long robe with a hood; the cloak behind stirs in the updraft from the chasm.
  // Lit from the front by the staff, falling into shadow at the back.
  const robe = ctx.createLinearGradient(-14, 0, 22, 0);
  robe.addColorStop(0, "#5b5246");
  robe.addColorStop(0.5, "#3a332b");
  robe.addColorStop(1, "#211d19");

  // Cloak, trailing behind.
  ctx.fillStyle = "#2a2520";
  ctx.beginPath();
  ctx.moveTo(4, -52);
  ctx.bezierCurveTo(14, -40, 20 + sway, -20, 28 + sway * 1.6, -2);
  ctx.lineTo(10, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-14, 0); // front hem
  ctx.bezierCurveTo(-12, -12, -9, -26, -8, -38); // front of robe
  ctx.bezierCurveTo(-9, -44, -10, -48, -8, -52); // chest to shoulder
  ctx.bezierCurveTo(-9, -58, -8, -63, -4, -66); // front of hood
  ctx.bezierCurveTo(0, -69, 7, -69, 10, -63); // rounded crown, slumped back
  ctx.bezierCurveTo(12, -59, 11, -55, 8, -52); // back of hood
  ctx.bezierCurveTo(9, -40, 11, -22, 13, 0); // back of robe
  ctx.closePath();
  ctx.fill();

  // The face lost in the hood's shadow, open towards the front.
  ctx.fillStyle = "#0d0b09";
  ctx.beginPath();
  ctx.moveTo(-8, -53);
  ctx.bezierCurveTo(-8.5, -58, -7, -63, -3.5, -64.5);
  ctx.bezierCurveTo(-1, -61, -1, -56, -4, -52);
  ctx.closePath();
  ctx.fill();

  // Sleeve reaching forward to the staff.
  ctx.fillStyle = "#4d453b";
  ctx.beginPath();
  ctx.moveTo(-6, -50);
  ctx.bezierCurveTo(-10, -54, -13, -58, -16, -60);
  ctx.lineTo(-15, -55);
  ctx.bezierCurveTo(-12, -50, -9, -46, -5, -42);
  ctx.closePath();
  ctx.fill();

  // Staff held upright in front.
  ctx.strokeStyle = "#5a5148";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.lineTo(-16, -86);
  ctx.stroke();

  ctx.globalCompositeOperation = "lighter";
  const cx = -16;
  const cy = -90;
  // A dome of pale light thrown forward as the lash lands.
  if (flare > 0) {
    ctx.strokeStyle = `rgba(200, 215, 255, ${0.55 * flare})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, -30, 48 + (1 - flare) * 12, Math.PI * 0.62, Math.PI * 1.42);
    ctx.stroke();
    const wash = ctx.createRadialGradient(cx, -40, 0, cx, -40, 80);
    wash.addColorStop(0, `rgba(190, 205, 255, ${0.22 * flare})`);
    wash.addColorStop(1, "rgba(190, 205, 255, 0)");
    ctx.fillStyle = wash;
    ctx.fillRect(cx - 80, -120, 160, 120);
  }
  const r = 12 + 26 * flare;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  glow.addColorStop(0, "rgba(240, 244, 255, 0.95)");
  glow.addColorStop(0.35, `rgba(185, 205, 255, ${0.4 + 0.4 * flare})`);
  glow.addColorStop(1, "rgba(150, 170, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Cool rim light down the front of the robe and hood.
  ctx.strokeStyle = `rgba(200, 212, 255, ${0.35 + 0.4 * flare})`;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.bezierCurveTo(-12, -12, -9, -26, -8, -38);
  ctx.bezierCurveTo(-9, -44, -10, -48, -8, -52);
  ctx.bezierCurveTo(-9, -58, -8, -63, -4, -66);
  ctx.bezierCurveTo(0, -69, 7, -69, 10, -63);
  ctx.stroke();
  ctx.globalCompositeOperation = "source-over";
  ctx.restore();
}
