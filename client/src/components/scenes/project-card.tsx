import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import type { Project } from "@/content/portfolio";
import { art } from "@/content/art";
import { gsap, prefersReducedMotion } from "@/lib/scroll";
import { sfx } from "@/lib/sound";

/*
 * A project as a Renaissance card. The face is an illuminated playing card
 * (gilt rules, corner flourishes, an arched window onto a painting); the
 * back is a manuscript leaf on parchment with the project's details.
 *
 * Layers, outermost first:
 *   [data-g=card]  dealt into place by the scroll timeline (gallery.tsx)
 *   .tilt          leans towards the pointer (quickTo, no React renders)
 *   .flip          turns 180° to show the back
 * Stardust is spawned in a flat layer beside .tilt so it is not distorted
 * by the 3D transforms.
 */

export interface CardArt {
  src: string;
  position: string;
  label: string;
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

/** Which painting each project's card shows in its arched window. */
export const projectCardArt: Record<string, CardArt> = {
  astrosentinel: { src: art.fresco.src, position: "50% 10%", label: "celestial ceiling" },
  "systemic-risk": { src: art.ship.src, position: "50% 38%", label: "ship in a storm" },
  loreshire: { src: art.mona.src, position: "50% 16%", label: "Mona Lisa" },
};
export const cardArtFor = (id: string): CardArt => projectCardArt[id] ?? { src: art.bust.src, position: "50% 30%", label: "" };

function Flourish({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
      <path d="M2 38 V14 Q2 2 14 2 H38" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M7 38 V18 Q7 7 18 7 H38" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
      <path d="M12 14 q4 -8 10 -2 q-6 2 -4 8 q-6 -2 -6 -6z" fill="currentColor" opacity="0.8" />
      <circle cx="14" cy="14" r="1.6" fill="currentColor" />
    </svg>
  );
}

function Corners({ tone }: { tone: string }) {
  const base = "absolute h-7 w-7";
  return (
    <>
      <Flourish className={`${base} left-2 top-2 ${tone}`} />
      <Flourish className={`${base} right-2 top-2 ${tone}`} style={{ transform: "scaleX(-1)" }} />
      <Flourish className={`${base} bottom-2 left-2 ${tone}`} style={{ transform: "scaleY(-1)" }} />
      <Flourish className={`${base} bottom-2 right-2 ${tone}`} style={{ transform: "scale(-1,-1)" }} />
    </>
  );
}

/** Golden specks flung out from the card's edges. */
function stardust(layer: HTMLElement) {
  const { width: w, height: h } = layer.getBoundingClientRect();
  const count = 64;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    const size = gsap.utils.random(2, 5);
    // Start somewhere on the perimeter.
    const edge = Math.floor(Math.random() * 4);
    const t = Math.random();
    const x = edge === 0 ? t * w : edge === 1 ? w : edge === 2 ? t * w : 0;
    const y = edge === 0 ? 0 : edge === 1 ? t * h : edge === 2 ? h : t * h;
    const dx = (x - w / 2) / (w / 2);
    const dy = (y - h / 2) / (h / 2);
    Object.assign(s.style, {
      position: "absolute",
      left: `${x}px`,
      top: `${y}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: "9999px",
      background: i % 5 === 0 ? "#fff6e1" : "#d9bf86",
      boxShadow: `0 0 ${size * 3}px ${size}px rgba(217,191,134,0.55)`,
      pointerEvents: "none",
    });
    layer.appendChild(s);
    gsap.fromTo(
      s,
      { xPercent: -50, yPercent: -50, opacity: 1, scale: gsap.utils.random(0.6, 1.4) },
      {
        x: dx * gsap.utils.random(40, 170) + gsap.utils.random(-30, 30),
        y: dy * gsap.utils.random(40, 150) - gsap.utils.random(20, 90),
        duration: gsap.utils.random(1.8, 3.4),
        ease: "power3.out",
        onComplete: () => s.remove(),
      },
    );
    // Fade late, with a twinkle, so the specks hang in the air before going out.
    gsap.to(s, { opacity: 0, scale: 0, duration: gsap.utils.random(1.6, 3), ease: "power2.in" });
    gsap.to(s, { filter: "brightness(1.8)", duration: 0.18, repeat: 5, yoyo: true, delay: gsap.utils.random(0, 0.8) });
  }
}

export function ProjectCard({ project, art, order }: { project: Project; art: CardArt; order: number }) {
  const [open, setOpen] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const tilt = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (!tiltRef.current || prefersReducedMotion()) return;
    tilt.current = {
      x: gsap.quickTo(tiltRef.current, "rotationX", { duration: 0.6, ease: "power3.out" }),
      y: gsap.quickTo(tiltRef.current, "rotationY", { duration: 0.6, ease: "power3.out" }),
    };
  }, []);

  // Turn the card, and keep only the visible side reachable by keyboard and screen readers.
  useEffect(() => {
    frontRef.current?.toggleAttribute("inert", open);
    backRef.current?.toggleAttribute("inert", !open);
    if (first.current) {
      first.current = false;
      return;
    }
    sfx.card();
    const reduce = prefersReducedMotion();
    gsap.to(flipRef.current, {
      rotationY: open ? 180 : 0,
      duration: reduce ? 0 : 1,
      ease: "power3.inOut",
    });
    if (!reduce) {
      gsap.fromTo(flipRef.current, { z: 0 }, { z: 90, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" });
      if (open && dustRef.current) {
        gsap.delayedCall(0.35, () => dustRef.current && stardust(dustRef.current));
        gsap.fromTo(glowRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.3, yoyo: true, repeat: 1, repeatDelay: 0.4, ease: "sine.inOut" });
      }
    }
    (open ? backRef.current?.querySelector<HTMLElement>("[data-focus]") : frontRef.current)?.focus({ preventScroll: true });
  }, [open]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !tilt.current || !tiltRef.current) return;
    const r = tiltRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    tilt.current.y((px - 0.5) * 14);
    tilt.current.x((0.5 - py) * 12);
    tiltRef.current.style.setProperty("--mx", `${px * 100}%`);
    tiltRef.current.style.setProperty("--my", `${py * 100}%`);
  };
  const onLeave = () => {
    tilt.current?.x(0);
    tilt.current?.y(0);
  };

  const face = "absolute inset-0 overflow-hidden [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

  return (
    <div className="relative h-full w-full [perspective:1300px]" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute -inset-6 rounded-[28px] opacity-0"
        style={{ background: "radial-gradient(closest-side, rgba(217,191,134,0.45), transparent)" }}
      />
      <div ref={tiltRef} className="tilt relative h-full w-full [transform-style:preserve-3d]">
        <div ref={flipRef} className="relative h-full w-full [transform-style:preserve-3d]">
          {/* Face: an illuminated card. */}
          <button
            ref={frontRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Open project ${project.index}: ${project.title}`}
            className={`${face} group flex flex-col border border-gold/50 bg-[#15130f] text-left shadow-[0_40px_70px_-25px_rgba(0,0,0,0.9)] transition-[border-color] duration-500 hover:border-gold`}
          >
            <span aria-hidden className="absolute inset-[7px] border border-gold/25" />
            <Corners tone="text-gold/70" />
            <span aria-hidden className="mt-4 flex items-center justify-center gap-3 font-display text-sm italic text-gold">
              <span className="h-px w-8 bg-gold/40" />
              {ROMAN[order]}
              <span className="h-px w-8 bg-gold/40" />
            </span>
            <span className="relative mx-6 mt-3 block h-[50%] overflow-hidden rounded-t-full border border-gold/40">
              <img
                src={art.src}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-110"
                style={{ objectPosition: art.position }}
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#15130f]/70 via-transparent to-transparent" />
            </span>
            <span className="mt-auto block px-6 pb-7 text-center">
              <span className="block text-[10px] uppercase tracking-[0.26em] text-muted-foreground">{project.category}</span>
              <span className="mt-2 block font-display text-[2rem] leading-none text-ivory">{project.title}</span>
              <span className="mt-1.5 block font-display text-sm italic text-parchment/70">{project.date}</span>
              <span className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-gold transition group-hover:text-ivory">
                ✦ Turn the card ✦
              </span>
            </span>
            {/* Light catching the gilt where the pointer is. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
              style={{ background: "radial-gradient(circle at var(--mx,50%) var(--my,30%), rgba(255,240,205,0.6), transparent 45%)" }}
            />
          </button>

          {/* Back: a manuscript leaf. */}
          <div
            ref={backRef}
            className={`${face} flex flex-col border border-burgundy/60 text-obsidian shadow-[0_40px_70px_-25px_rgba(0,0,0,0.9)] [transform:rotateY(180deg)]`}
            style={{
              background:
                "radial-gradient(ellipse at 50% 40%, #e4d9c1 0%, #d8cdb6 55%, #b9a986 100%)",
            }}
          >
            <span aria-hidden className="absolute inset-[7px] border border-burgundy/30" />
            <Corners tone="text-burgundy/60" />
            <div className="relative flex min-h-0 flex-1 flex-col px-5 pb-4 pt-5" data-lenis-prevent>
              <div className="flex items-start justify-between gap-3">
                <p className="text-[10px] uppercase tracking-[0.24em] text-bronze">
                  Nº {project.index} · {project.date}
                </p>
                <button
                  type="button"
                  data-focus
                  onClick={() => setOpen(false)}
                  className="-mr-1 -mt-1 grid h-7 w-7 place-items-center text-burgundy/70 transition hover:text-burgundy"
                  aria-label={`Turn ${project.title} back over`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
              <h3 className="mt-1 font-display text-[1.75rem] font-semibold leading-none text-burgundy">{project.title}</h3>
              <p className="mt-2 font-display text-[15px] italic leading-snug text-obsidian/80">
                <span className="float-left mr-1.5 font-display text-[2.6rem] font-semibold leading-[0.8] text-bronze">
                  {project.tagline.charAt(0)}
                </span>
                {project.tagline.slice(1)}
              </p>
              <ul className="mt-2.5 min-h-0 space-y-1 overflow-y-auto pr-1 text-[12px] leading-[1.42] text-obsidian/85">
                {project.points.map((pt) => (
                  <li key={pt} className="grid grid-cols-[0.9rem_1fr]">
                    <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 rotate-45 bg-burgundy/70" />
                    {pt}
                  </li>
                ))}
              </ul>
              <ul className="mt-3 flex flex-wrap gap-1" aria-label="Stack">
                {project.stack.slice(0, 6).map((s) => (
                  <li key={s} className="border border-burgundy/35 px-1.5 py-0.5 font-mono text-[10px] text-burgundy">
                    {s}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-[10px] uppercase tracking-[0.2em]">
                <Link href={`/work/${project.id}`} className="inline-flex items-center gap-1.5 font-semibold text-burgundy hover:underline">
                  Case study <ArrowRight className="h-3 w-3" />
                </Link>
                {project.links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-obsidian/70 hover:text-obsidian"
                  >
                    {l.label} <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div ref={dustRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" />
    </div>
  );
}
