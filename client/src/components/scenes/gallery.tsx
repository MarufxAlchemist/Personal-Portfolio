import { useRef, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { art } from "@/content/art";
import { projects } from "@/content/portfolio";
import { driftMotes, gsap, playWhileVisible, sway, useScene } from "@/lib/scroll";
import { Motes } from "./motes";
import { ProjectCard, cardArtFor } from "./project-card";

/*
 * Scene IV. The kintsugi bust looms behind a deck of three project cards.
 * Wide screens: the section pins and scrolling deals the cards in from the
 * right, one after another, sliding and turning into a fanned row.
 * Phones: no pin; each card slides in from alternate sides as it arrives.
 * Any card can be turned over (click, tap, Enter) to read the project.
 */

const GLINT_MASK =
  "linear-gradient(115deg, transparent calc(var(--glint, -30%) - 6%), black var(--glint, -30%), transparent calc(var(--glint, -30%) + 6%))";
const SWEEP_MASK =
  "linear-gradient(172deg, transparent calc(var(--sweep, -20%) - 14%), black var(--sweep, -20%), transparent calc(var(--sweep, -20%) + 14%))";

export function Gallery() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ desktop, reduce }) => {
    const q = gsap.utils.selector(ref);
    const M = reduce ? 0 : 1;
    const cards = q("[data-g=card]");

    if (!reduce) {
      playWhileVisible(ref.current!, [
        sway(q("[data-amb=float]"), { yPercent: -1.4, rotate: 0.7 }, 5.5),
        gsap.fromTo(q("[data-amb=glint]"), { "--glint": "-30%" }, { "--glint": "130%", duration: 5.5, ease: "power1.inOut", repeat: -1, repeatDelay: 1.8 }),
        sway(q("[data-g=glow]"), { scale: 1.08 }, 4),
        ...driftMotes(q("[data-mote]")),
      ]);
    }

    if (!desktop) {
      gsap.fromTo(q("[data-g=bust]"), { yPercent: 10 * M, scale: 1 + 0.12 * M }, { yPercent: -8 * M, scale: 1, ease: "none", scrollTrigger: { trigger: q("[data-g=stage]")[0], start: "top bottom", end: "bottom top", scrub: reduce ? true : 1 } });
      cards.forEach((el, i) => {
        const side = i % 2 ? 1 : -1;
        gsap.fromTo(
          el,
          { x: () => side * 0.7 * innerWidth * M, rotate: side * 14 * M, autoAlpha: 0 },
          { x: 0, rotate: side * -1.5 * M, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 95%", end: "top 50%", scrub: reduce ? true : 1, invalidateOnRefresh: true } },
        );
      });
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "gallery",
        trigger: ref.current,
        start: "top top",
        end: "+=240%",
        pin: true,
        scrub: reduce ? true : 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(q("[data-g=bust]"), { scale: 1 + 0.4 * M, opacity: 0.2 }, { scale: 1, opacity: 0.6, duration: 2.4, ease: "power1.out" }, 0)
      .fromTo(q("[data-g=sweep]"), { "--sweep": "-25%" }, { "--sweep": "125%", duration: 5.4 }, 0)
      .fromTo(q("[data-g=numeral]"), { yPercent: 20 * M }, { yPercent: -30 * M, duration: 5.4 }, 0)
      .fromTo(q("[data-g=head] > *"), { autoAlpha: 0, y: 30 * M }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.15, ease: "power2.out" }, 0.1);

    // Deal the cards: each slides in from off-stage right, turning as it lands in the fan.
    cards.forEach((el, i) => {
      const slot = i - (cards.length - 1) / 2; // -1, 0, 1
      tl.fromTo(
        el,
        { xPercent: slot * 114, x: () => innerWidth * 0.75 * M, y: () => innerHeight * 0.25 * M, rotate: 26 * M, rotationY: -55 * M, autoAlpha: 0 },
        { x: 0, y: Math.abs(slot) * 16 * M, rotate: slot * 4 * M, rotationY: 0, autoAlpha: 1, duration: 1.5, ease: "power3.out" },
        0.7 + i * 1.05,
      );
    });
    tl.fromTo(q("[data-g=hint]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 3.9).to({}, { duration: 0.9 });
  });

  return (
    <section
      id="scene-works"
      ref={ref}
      className="relative overflow-hidden bg-obsidian pb-24 md:h-[100svh] md:min-h-[640px] md:pb-0"
      style={{ "--cw": "min(330px, 22vw, 43svh)" } as CSSProperties}
      aria-labelledby="works-title"
    >
      <span
        data-g="numeral"
        aria-hidden
        className="pointer-events-none absolute -right-[2vw] bottom-[-6%] hidden font-display leading-none text-ivory/[0.035] [font-size:38vw] md:block"
      >
        IV
      </span>

      {/* The bust, looming behind the deck. */}
      <div data-g="stage" className="relative flex h-[62svh] items-center justify-center md:absolute md:inset-0 md:h-auto">
        <div
          data-g="glow"
          aria-hidden
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 40% 42% at 50% 50%, rgba(117,96,61,0.3), transparent 72%)" }}
        />
        <div
          data-g="bust"
          className="relative h-[62svh] origin-[50%_35%] will-change-transform md:h-[120svh]"
          style={{
            aspectRatio: `${art.bust.width} / ${art.bust.height}`,
            maskImage: "radial-gradient(ellipse 50% 50% at 50% 46%, black 58%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 50% 50% at 50% 46%, black 58%, transparent 100%)",
          }}
        >
          <div data-amb="float" className="absolute inset-0 will-change-transform">
            <img src={art.bust.src} alt={art.bust.alt} width={art.bust.width} height={art.bust.height} loading="lazy" className="absolute inset-0 h-full w-full" />
            <img
              data-g="sweep"
              src={art.bust.src}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 h-full w-full mix-blend-screen"
              style={{ filter: "brightness(1.35) saturate(1.25)", maskImage: SWEEP_MASK, WebkitMaskImage: SWEEP_MASK }}
            />
            <img
              data-amb="glint"
              src={art.bust.src}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 h-full w-full opacity-60 mix-blend-screen"
              style={{ filter: "brightness(1.6) saturate(1.4)", maskImage: GLINT_MASK, WebkitMaskImage: GLINT_MASK }}
            />
          </div>
        </div>
        <Motes spots={[[30, 30], [62, 24], [45, 70], [70, 55], [25, 60], [55, 40], [38, 48], [66, 78], [18, 40], [82, 30]]} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-obsidian to-transparent md:hidden" />
      </div>

      {/* Heading. */}
      <div
        data-g="head"
        className="relative -mt-24 px-5 md:absolute md:left-[6vw] md:right-[6vw] md:top-[11svh] md:mt-0 md:flex md:items-end md:justify-between md:px-0"
      >
        <div>
          <p className="kicker">IV · The works</p>
          <h2 id="works-title" className="mt-3 font-display text-5xl font-medium leading-[1] text-ivory md:text-[3.2rem]">
            Selected <span className="italic text-parchment">projects</span>
          </h2>
        </div>
        <Link
          href="/work"
          className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-parchment transition hover:text-gold md:mt-0"
        >
          All projects <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* The deck. */}
      <div className="relative mt-12 flex flex-col items-center gap-14 md:absolute md:inset-0 md:mt-0 md:block">
        {projects.map((p, i) => (
          <div
            key={p.id}
            data-g="card"
            className="relative aspect-[1/1.45] w-[min(84vw,330px)] md:absolute md:left-1/2 md:top-[60%] md:ml-[calc(var(--cw)/-2)] md:mt-[calc(var(--cw)*-0.725)] md:w-[var(--cw)]"
            style={{ zIndex: i === 1 ? 2 : 1 }}
          >
            <ProjectCard project={p} art={cardArtFor(p.id)} order={i} />
          </div>
        ))}
      </div>

      <p
        data-g="hint"
        className="mt-10 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground md:absolute md:inset-x-0 md:bottom-[3.5svh] md:mt-0"
      >
        ✦ Select a card to turn it over ✦
      </p>
    </section>
  );
}
