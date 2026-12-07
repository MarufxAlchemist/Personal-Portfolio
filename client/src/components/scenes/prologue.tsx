import { useRef } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { art } from "@/content/art";
import { journey } from "@/content/portfolio";
import { ScrollTrigger, driftMotes, gsap, playWhileVisible, scrollToY, sway, useScene } from "@/lib/scroll";
import { forward, sfx } from "@/lib/sound";
import { Motes } from "./motes";

/*
 * Scenes I and II share one pinned stage so the hand-off is continuous:
 * the knight kneels; as you scroll the name lifts away, the knight
 * drifts towards you and a window into the storm opens
 * from where he kneels until the ship fills the stage and the voyage
 * (education, work and milestones) is told over it.
 *
 * The knight is a cut-out (knight-cutout.png, made from knight.jpg by
 * scripts/cutout_knight.py with the white studio background removed), so he
 * stands directly on the page with no backdrop of his own.
 */

/*
 * The knight in three stacked layers (made by scripts/split_knight.py) so the
 * sword can move: the body, the sword, and the gauntlet on top so the sword
 * stays in the fist. The sword turns about the middle of the fist.
 */
const KNIGHT = { body: "/art/knight-body.png", sword: "/art/knight-sword.png", hand: "/art/knight-hand.png" };
const SWORD_PIVOT = "15.42% 20.38%";
// The path of the sword tip as it slashes from 150 to 30 degrees, in the
// image's own 707x736 units: centre (109, 150), radius 560.
const TRAIL = "M -171 -335 A 560 560 0 0 0 -171 635";
// The cut across the name: the two halves meet along this diagonal.
const CUT_TOP = "polygon(-5% -20%, 105% -20%, 105% 42%, -5% 64%)";
const CUT_BOTTOM = "polygon(-5% 64%, 105% 42%, 105% 120%, -5% 120%)";

function NameWords() {
  return (
    <>
      <span className="block overflow-hidden pb-[0.06em] md:inline-block">
        <span data-intro="word" className="inline-block">
          Maruf
        </span>
      </span>{" "}
      <span className="block overflow-hidden pb-[0.06em] md:inline-block">
        <span data-intro="word" className="inline-block italic text-parchment">
          Nadaf
        </span>
      </span>
    </>
  );
}

/** The scroll cue jumps to the voyage, part-way through the shared pin. */
function toVoyage() {
  const st = ScrollTrigger.getById("prologue");
  if (st) scrollToY(st.start + (st.end - st.start) * 0.66);
}

export function Prologue() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ desktop, reduce }) => {
    const q = gsap.utils.selector(ref);
    const M = reduce ? 0 : 1; // movement factor: reduced motion keeps only fades
    const origin = desktop ? "56% 55%" : "50% 60%";

    if (!reduce) {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(q("[data-intro=knight]"), { opacity: 0, scale: 1.05, yPercent: 2, duration: 2.6 }, 0.2)
        .from(q("[data-intro=word]"), { yPercent: 105, duration: 1.5, stagger: 0.14 }, 0.55)
        .from(q("[data-intro=cue]"), { opacity: 0, duration: 1 }, 1.6);
    }

    gsap.set(q("[data-p=sword]"), { transformOrigin: SWORD_PIVOT });
    gsap.set(q("[data-cut]"), { transformOrigin: "50% 52%" });
    const ship = q("[data-p=ship]");
    gsap.set(ship, reduce ? { autoAlpha: 0 } : { clipPath: `circle(0% at ${origin})` });
    gsap.set(q("[data-v]"), { autoAlpha: 0, y: 28 * M });

    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "prologue",
          trigger: ref.current,
          start: "top top",
          end: desktop ? "+=300%" : "+=240%",
          pin: true,
          scrub: reduce ? true : 1,
          anticipatePin: 1,
        },
      })
      // The knight raises his sword, then slashes down; the slash cuts the name
      // along a diagonal and the two halves slide apart and fade.
      .to(q("[data-p=sword]"), { rotation: 150 * M, duration: 1.1, ease: "power2.inOut" }, 0)
      .to(q("[data-p=sword]"), { rotation: 30 * M, duration: 0.45, ease: "power3.in" }, 1.15)
      .call(forward("prologue", sfx.slash), [], 1.12)
      .to(q("[data-cut=top]"), { xPercent: -5 * M, yPercent: -22 * M, rotation: -2.5 * M, autoAlpha: 0, duration: 1.3, ease: "power2.in" }, 1.6)
      .to(q("[data-cut=bottom]"), { xPercent: 5 * M, yPercent: 22 * M, rotation: 1.5 * M, autoAlpha: 0, duration: 1.3, ease: "power2.in" }, 1.6)
      .fromTo(q("[data-p=cue]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, immediateRender: false }, 0)
      // The trail of the blade and the line where it cuts the name.
      .fromTo(
        q("[data-p=trail]"),
        { attr: { "stroke-dashoffset": 1 }, opacity: reduce ? 0 : 0.9 },
        { attr: { "stroke-dashoffset": 0 }, opacity: reduce ? 0 : 0.9, duration: 0.45, ease: "power3.in", immediateRender: false },
        1.15,
      )
      .to(q("[data-p=trail]"), { opacity: 0, duration: 0.6 }, 1.65)
      .fromTo(
        q("[data-p=cutline]"),
        { clipPath: "inset(0% 0% 0% 100%)", opacity: reduce ? 0 : 1 },
        { clipPath: "inset(0% 0% 0% 0%)", opacity: reduce ? 0 : 1, duration: 0.25, ease: "power2.out", immediateRender: false },
        1.42,
      )
      .to(q("[data-p=cutline]"), { opacity: 0, duration: 0.5 }, 1.7)
      .to(q("[data-p=knight]"), { scale: 1 + 0.16 * M, yPercent: -5 * M, duration: 3.6 }, 0)
      // The storm opens from where the knight kneels.
      .to(ship, reduce ? { autoAlpha: 1, duration: 1.6 } : { clipPath: `circle(150% at ${origin})`, duration: 2.8, ease: "power2.in" }, 2.1)
      .fromTo(q("[data-p=shipInner]"), { scale: 1 + 0.32 * M }, { scale: 1 + 0.04 * M, duration: 4.4, ease: "power1.out" }, 2.1)
      .to(q("[data-p=knight]"), { autoAlpha: 0, duration: 0.8 }, 4.2)
      // Scene II: the voyage. Background drifts slowly, the swell moves on its own.
      .to(q("[data-v]"), { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.32 }, 4.6)
      .to(q("[data-p=shipInner]"), { scale: 1, yPercent: -3 * M, xPercent: -1.5 * M, duration: 4.2 }, 6.5)
      .fromTo(q("[data-p=sea]"), { scale: 1, yPercent: 0 }, { scale: 1 + 0.07 * M, yPercent: -3 * M, duration: 8.2, ease: "sine.inOut" }, 2.5)
      .to(q("[data-p=shipDim]"), { opacity: 0.5, duration: 1.2 }, 9.4)
      .to({}, { duration: 0.6 });

    // Ambient life while the stage is on screen: dust drifts, the knight breathes, the ship rolls on the swell
    // and lightning now and then catches the sky.
    if (!reduce) {
      const lightning = gsap.timeline({ repeat: -1, repeatRefresh: true, repeatDelay: 0.5 });
      lightning
        .to(q("[data-amb=lightning]"), { opacity: () => gsap.utils.random(0.5, 0.9), duration: 0.07, delay: () => gsap.utils.random(3, 8) })
        .to(q("[data-amb=lightning]"), { opacity: 0.1, duration: 0.12 })
        .to(q("[data-amb=lightning]"), { opacity: () => gsap.utils.random(0.4, 0.8), duration: 0.06 })
        .to(q("[data-amb=lightning]"), { opacity: 0, duration: 0.9, ease: "power2.out" });
      playWhileVisible(ref.current!, [
        sway(q("[data-intro=knight]"), { scale: 1.012, yPercent: -0.5 }, 3.4, 3),
        sway(q("[data-amb=rock]"), { rotate: 1.4, yPercent: -1.2, xPercent: 0.6 }, 4.2),
        sway(q("[data-amb=swell]"), { yPercent: -1.6, scaleY: 1.035 }, 2.9, 0.6),
        lightning,
        ...driftMotes(q("[data-mote]")),
      ]);
    }
  });

  return (
    <section
      id="scene-knight"
      ref={ref}
      className="relative isolate h-[100svh] min-h-[560px] overflow-hidden bg-obsidian"
      aria-label="Introduction and journey"
    >
      {/* Two columns on the page grid (the same container as the top bar): the name
          centred on the left, the knight centred on the right. */}
      <div className="pointer-events-none absolute inset-0 md:container md:mx-auto md:grid md:grid-cols-[1.2fr_1fr] md:items-center md:px-10 md:pt-16">
        <div data-p="name" className="absolute inset-x-0 top-[13svh] md:relative md:top-auto">
          <h1
            data-cut="top"
            className="px-[5vw] font-display font-medium leading-[0.86] tracking-[-0.02em] text-ivory [font-size:clamp(4.6rem,23vw,8rem)] md:whitespace-nowrap md:px-0 md:[font-size:clamp(4rem,9vw,9.5rem)]"
            style={{ clipPath: CUT_TOP }}
          >
            <NameWords />
          </h1>
          {/* The lower half of the name: the same letters, cut along the diagonal. */}
          <div
            data-cut="bottom"
            aria-hidden
            className="absolute inset-0 px-[5vw] font-display font-medium leading-[0.86] tracking-[-0.02em] text-ivory [font-size:clamp(4.6rem,23vw,8rem)] md:whitespace-nowrap md:px-0 md:[font-size:clamp(4rem,9vw,9.5rem)]"
            style={{ clipPath: CUT_BOTTOM }}
          >
            <NameWords />
          </div>
          {/* The line of the cut, drawn from the knight's side when the blade passes. */}
          <div data-p="cutline" aria-hidden className="absolute -inset-x-[5%] inset-y-0 opacity-0">
            <svg viewBox="0 0 110 100" preserveAspectRatio="none" className="h-full w-full">
              <line x1="110" y1="42" x2="0" y2="64" stroke="#e8decb" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-[14svh] flex h-[46svh] justify-center md:static md:h-[min(58svh,32vw)]">
          <div
            data-p="knight"
            className="h-full origin-[50%_70%] will-change-transform"
            style={{ aspectRatio: `${art.knight.width} / ${art.knight.height}` }}
          >
            <div data-intro="knight" className="relative h-full w-full">
              <img src={KNIGHT.body} alt={art.knight.alt} width={art.knight.width} height={art.knight.height} className="absolute inset-0 h-full w-full" />
              <img data-p="sword" src={KNIGHT.sword} alt="" aria-hidden width={art.knight.width} height={art.knight.height} className="absolute inset-0 h-full w-full will-change-transform" />
              <img src={KNIGHT.hand} alt="" aria-hidden width={art.knight.width} height={art.knight.height} className="absolute inset-0 h-full w-full" />
              {/* The trail of the blade's tip during the slash. */}
              <svg aria-hidden viewBox="0 0 707 736" className="absolute inset-0 h-full w-full overflow-visible">
                <defs>
                  <linearGradient id="trail-fade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#e8decb" stopOpacity="0" />
                    <stop offset="0.6" stopColor="#e8decb" stopOpacity="0.5" />
                    <stop offset="1" stopColor="#f3ead6" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                <path
                  data-p="trail"
                  d={TRAIL}
                  pathLength={1}
                  fill="none"
                  stroke="url(#trail-fade)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  opacity="0"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <Motes
        spots={[[58, 40], [64, 62], [70, 34], [74, 52], [80, 44], [61, 74], [68, 48], [77, 66], [55, 56], [72, 26], [84, 58], [66, 30]]}
        className="hidden md:block"
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[22svh] bg-gradient-to-t from-obsidian to-transparent" />

      {/* Scroll guide: a mouse with a turning wheel; clicking it moves on to the voyage. */}
      {/* The intro fades the button in; the scroll fades this wrapper out, so the two never fight. */}
      <div data-p="cue" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 md:bottom-8">
      <button
        type="button"
        data-intro="cue"
        onClick={toVoyage}
        aria-label="Scroll down"
        className="flex flex-col items-center gap-2.5 text-[10px] uppercase tracking-[0.3em] text-ivory/60 transition-colors hover:text-ivory focus-visible:text-ivory focus-visible:outline-none"
      >
        Scroll down
        <span className="flex h-10 w-6 justify-center rounded-full border border-ivory/35 pt-2">
          <span className="h-2 w-[2px] rounded-full bg-gold animate-[cue-wheel_1.8s_ease-in-out_infinite] motion-reduce:animate-none" />
        </span>
      </button>
      </div>

      {/* Scene II: the storm. */}
      <div
        data-p="ship"
        className="absolute inset-0 overflow-hidden md:left-auto md:w-[64vw] md:[mask-image:linear-gradient(to_right,transparent,black_32%)]"
      >
        <div data-p="shipInner" className="absolute inset-0 will-change-transform">
          <div data-amb="rock" className="absolute -inset-[5%] origin-[50%_85%] will-change-transform">
          <img
            src={art.ship.src}
            alt={art.ship.alt}
            width={art.ship.width}
            height={art.ship.height}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
          />
          {/* The same canvas again, masked to the waves, so the swell can move on its own. */}
          <div data-amb="swell" className="absolute inset-0 origin-bottom will-change-transform">
          <img
            data-p="sea"
            src={art.ship.src}
            alt=""
            aria-hidden
            loading="lazy"
            className="absolute inset-0 h-full w-full origin-bottom object-cover object-[50%_40%] [mask-image:linear-gradient(to_bottom,transparent_58%,black_80%)] will-change-transform"
          />
          </div>
          </div>
          <div
            data-amb="lightning"
            aria-hidden
            className="absolute inset-0 opacity-0 mix-blend-screen"
            style={{ background: "radial-gradient(ellipse 45% 35% at 38% 14%, rgba(255,244,214,0.55), rgba(180,154,101,0.18) 50%, transparent 75%)" }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-transparent md:hidden" />
        <div data-p="shipDim" className="absolute inset-0 bg-obsidian opacity-0" />
      </div>

      <div
        data-p="voyage"
        className="absolute inset-x-[5vw] bottom-[6svh] md:bottom-auto md:left-[6vw] md:right-auto md:top-1/2 md:max-w-[30rem] md:-translate-y-1/2"
      >
        <p data-v className="kicker">
          II · The voyage
        </p>
        <h2 data-v className="mt-4 font-display text-4xl font-medium leading-[1.02] text-ivory md:text-6xl">
          The voyage so far
        </h2>
        <ol className="mt-6 md:mt-8">
          {journey.map((j) => (
            <li
              key={j.short}
              data-v
              className="grid grid-cols-[3.6rem_1fr] gap-3 border-b border-gold/15 py-2.5 first:border-t first:border-t-gold/25 md:grid-cols-[4.5rem_1fr] md:py-3"
            >
              <span className="pt-0.5 font-mono text-[11px] uppercase tracking-wider text-gold">{j.badge}</span>
              <span>
                <span className="block text-sm text-ivory md:text-[15px]">{j.role}</span>
                <span className="block text-xs text-muted-foreground md:text-[13px]">{j.place}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link
          data-v
          href="/journey"
          className="mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-parchment transition hover:text-gold md:mt-7"
        >
          Open the journey <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
