import { useRef } from "react";
import { art } from "@/content/art";
import { profile, timeline } from "@/content/portfolio";
import { flicker, gsap, playWhileVisible, sway, useScene } from "@/lib/scroll";

/*
 * Scene III, unpinned so the reader keeps full control. Four depths move at
 * different rates against the scroll: a faint inscription drifting sideways
 * behind everything, the gilt frame (slow), the painting inside it (counter-
 * scaling) and the text column (normal speed, lines revealed in sequence).
 */

const work = timeline.find((t) => t.kind === "work");
const degree = timeline.find((t) => t.kind === "education");

const facts = [
  { k: "Now", v: work ? `${work.title}, ${work.org}` : "" },
  { k: "Study", v: degree ? `${degree.title}, ${degree.period.replace(" — ", "–")}` : "" },
  { k: "Focus", v: "AI systems · real-time data pipelines · quantitative models" },
  { k: "Based", v: profile.location },
  { k: "Status", v: profile.status },
].filter((f) => f.v);

export function Artist() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ reduce }) => {
    const q = gsap.utils.selector(ref);
    const M = reduce ? 0 : 1;
    const st = { trigger: ref.current, scrub: reduce ? true : 1.2 };

    gsap.fromTo(q("[data-a=inscription]"), { xPercent: 8 * M }, { xPercent: -22 * M, ease: "none", scrollTrigger: { ...st, start: "top bottom", end: "bottom top" } });
    gsap.fromTo(q("[data-a=frame]"), { y: 120 * M, rotate: -2.5 * M }, { y: -70 * M, rotate: 0.5 * M, ease: "none", scrollTrigger: { ...st, start: "top bottom", end: "bottom top" } });
    gsap.fromTo(
      q("[data-a=canvas]"),
      { clipPath: reduce ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)", opacity: reduce ? 0 : 1 },
      { clipPath: "inset(0% 0 0 0)", opacity: 1, ease: "power2.out", scrollTrigger: { ...st, start: "top 80%", end: "top 25%" } },
    );
    gsap.fromTo(q("[data-a=paint]"), { scale: 1 + 0.25 * M }, { scale: 1, ease: "none", scrollTrigger: { ...st, start: "top 80%", end: "bottom 30%" } });
    gsap.fromTo(q("[data-a=spot]"), { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { ...st, start: "top 60%", end: "top 10%" } });
    gsap.fromTo(
      q("[data-a=line]"),
      { autoAlpha: 0, y: 34 * M },
      { autoAlpha: 1, y: 0, stagger: 0.12, ease: "power2.out", scrollTrigger: { ...st, start: "top 70%", end: "center 55%" } },
    );

    // Candlelight on the canvas, and the eye drifting slowly over it.
    if (!reduce) {
      playWhileVisible(ref.current!, [
        flicker(q("[data-amb=candle]"), 0.15, 0.6, [0.15, 0.55]),
        sway(q("[data-amb=pan]"), { xPercent: -2.5, yPercent: -1.5, scale: 1.06 }, 9),
        sway(q("[data-a=frame]"), { rotate: 0.8 }, 6.5, 1),
      ]);
    }
  });

  return (
    <section
      id="scene-artist"
      ref={ref}
      className="relative overflow-hidden bg-obsidian py-28 md:py-44"
      aria-labelledby="artist-title"
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-obsidian to-transparent" />
      <p
        data-a="inscription"
        aria-hidden
        className="pointer-events-none absolute left-0 top-[16%] whitespace-nowrap font-display italic leading-none text-ivory/[0.045] [font-size:clamp(6rem,17vw,17rem)]"
      >
        Ars longa, vita brevis
      </p>

      <div className="container relative mx-auto grid items-center gap-16 px-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-20 md:px-10">
        <figure className="relative mx-auto w-[min(72vw,330px)] md:w-[min(28vw,360px)]">
          <div
            data-a="spot"
            aria-hidden
            className="pointer-events-none absolute -inset-x-1/2 -top-1/2 bottom-0"
            style={{ background: "radial-gradient(ellipse 50% 55% at 50% 45%, rgba(180,154,101,0.22), transparent 70%)" }}
          />
          <div data-a="frame" className="will-change-transform">
          <div className="gilt">
            <div data-a="canvas" className="relative overflow-hidden">
              <div data-amb="pan" className="will-change-transform">
              <img
                data-a="paint"
                src={art.painter.src}
                alt={art.painter.alt}
                width={art.painter.width}
                height={art.painter.height}
                loading="lazy"
                className="block h-auto w-full will-change-transform"
              />
              </div>
              <div
                data-amb="candle"
                aria-hidden
                className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                style={{ background: "radial-gradient(ellipse 70% 55% at 30% 35%, rgba(255,214,150,0.9), transparent 70%)" }}
              />
            </div>
          </div>
          <figcaption className="placard mt-5 max-w-[18rem]">{art.painter.caption}</figcaption>
          </div>
        </figure>

        <div>
          <p data-a="line" className="kicker">
            III · The artist
          </p>
          <h2 id="artist-title" data-a="line" className="mt-5 font-display text-5xl font-medium leading-[1] text-ivory md:text-7xl">
            Behind <span className="italic text-parchment">the work</span>
          </h2>
          <p data-a="line" className="mt-7 max-w-xl text-[1.05rem] leading-relaxed text-ivory/80">
            {profile.summary}
          </p>
          <dl className="mt-10 max-w-xl border-t border-gold/20">
            {facts.map((f) => (
              <div key={f.k} data-a="line" className="grid grid-cols-[5rem_1fr] gap-4 border-b border-gold/15 py-3">
                <dt className="pt-0.5 text-[11px] uppercase tracking-[0.22em] text-gold">{f.k}</dt>
                <dd className="text-[15px] text-ivory/85">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
