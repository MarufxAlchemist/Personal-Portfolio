import { useRef } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { art } from "@/content/art";
import { achievements, skills } from "@/content/portfolio";
import { gsap, playWhileVisible, sway, useScene } from "@/lib/scroll";

/*
 * Scene V, laid out like a museum catalogue. The portrait hangs in a frame
 * that drifts slower than the page while the painting inside it settles
 * from a close crop; a small "detail" plate (the folded hands, cropped with
 * CSS) moves faster, so the three layers separate in depth.
 */

const roman = ["I", "II", "III", "IV", "V", "VI"];

export function Portrait() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ reduce }) => {
    const q = gsap.utils.selector(ref);
    const M = reduce ? 0 : 1;
    const st = { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: reduce ? true : 1.2 };

    gsap.fromTo(q("[data-m=frame]"), { yPercent: 14 * M }, { yPercent: -10 * M, ease: "none", scrollTrigger: st });
    gsap.fromTo(q("[data-m=paint]"), { scale: 1 + 0.22 * M }, { scale: 1, ease: "none", scrollTrigger: { ...st, end: "center center" } });
    gsap.fromTo(q("[data-m=detail]"), { yPercent: 70 * M, rotate: 3 * M }, { yPercent: -60 * M, rotate: -2 * M, ease: "none", scrollTrigger: st });
    gsap.fromTo(q("[data-m=veil]"), { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { ...st, start: "top 85%", end: "top 30%" } });
    q("[data-m=row]").forEach((el) =>
      gsap.from(el, {
        autoAlpha: 0,
        y: 30 * M,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", end: "top 70%", scrub: reduce ? true : 1 },
      }),
    );

    // Sfumato: mist drifts across the landscape; the eye wanders over the portrait.
    if (!reduce) {
      playWhileVisible(ref.current!, [
        sway(q("[data-amb=mist]"), { xPercent: 18, opacity: 0.9 }, 11),
        sway(q("[data-amb=mist2]"), { xPercent: -14, opacity: 0.4 }, 8, 2),
        sway(q("[data-amb=gaze]"), { scale: 1.05, xPercent: 1.5, yPercent: 1.5 }, 10),
        sway(q("[data-m=detail] > div"), { rotate: -1.5, y: -6 }, 4.5),
      ]);
    }
  });

  return (
    <section id="scene-portrait" ref={ref} className="relative overflow-hidden bg-obsidian pb-16 pt-28 md:pb-20 md:pt-40" aria-labelledby="portrait-title">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 40% 50% at 78% 40%, rgba(53,51,40,0.55), transparent 70%)" }}
      />
      <div className="container relative mx-auto grid gap-20 px-5 md:px-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-24">
        <div className="order-2 lg:order-1">
          <p data-m="row" className="kicker">
            V · The toolkit
          </p>
          <h2 id="portrait-title" data-m="row" className="mt-5 font-display text-5xl font-medium leading-[1] text-ivory md:text-7xl">
            Tools of <span className="italic text-parchment">the trade</span>
          </h2>
          <p data-m="row" className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/75">
            What I reach for when building AI systems, data pipelines and the web apps around them, plus the certificates and
            hackathons along the way.
          </p>

          <dl className="mt-12 border-t border-gold/25">
            {skills.map((g, i) => (
              <div
                key={g.group}
                data-m="row"
                className="grid gap-2 border-b border-gold/15 py-5 md:grid-cols-[3rem_11rem_1fr] md:items-baseline md:gap-4"
              >
                <span className="hidden font-display text-lg italic text-gold md:block">{roman[i]}.</span>
                <dt className="font-display text-2xl text-ivory">{g.group}</dt>
                <dd className="text-[15px] leading-relaxed text-ivory/75">{g.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>

          <h3 data-m="row" className="mt-16 font-display text-3xl text-ivory">
            Recognition
          </h3>
          <ul className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {achievements.map((a) => (
              <li key={a.title} data-m="row" className="border-l border-gold/40 pl-4">
                <p className="text-[15px] text-ivory">{a.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{a.detail}</p>
              </li>
            ))}
          </ul>

          <Link
            href="/toolkit"
            data-m="row"
            className="mt-12 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-parchment transition hover:text-gold"
          >
            The full toolkit <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative order-1 mx-auto w-[min(76vw,400px)] lg:order-2 lg:mt-24 lg:self-start">
          <figure data-m="frame" className="will-change-transform">
            <div className="gilt">
              <div className="relative overflow-hidden">
                <div data-amb="gaze" className="origin-[50%_30%] will-change-transform">
                <img
                  data-m="paint"
                  src={art.mona.src}
                  alt={art.mona.alt}
                  width={art.mona.width}
                  height={art.mona.height}
                  loading="lazy"
                  className="block h-auto w-full will-change-transform"
                />
                </div>
                <div
                  data-amb="mist"
                  aria-hidden
                  className="pointer-events-none absolute -left-1/4 top-[4%] h-[34%] w-[90%] opacity-50 mix-blend-screen blur-md"
                  style={{ background: "radial-gradient(ellipse at center, rgba(214,222,206,0.35), transparent 70%)" }}
                />
                <div
                  data-amb="mist2"
                  aria-hidden
                  className="pointer-events-none absolute -right-1/4 top-[22%] h-[22%] w-[80%] opacity-20 mix-blend-screen blur-md"
                  style={{ background: "radial-gradient(ellipse at center, rgba(214,222,206,0.35), transparent 70%)" }}
                />
                <div data-m="veil" aria-hidden className="absolute inset-0 bg-obsidian" />
              </div>
            </div>
            <figcaption className="placard mt-5">{art.mona.caption}</figcaption>
          </figure>

          <figure
            data-m="detail"
            aria-hidden
            className="absolute -left-[14%] bottom-[4%] w-[42%] will-change-transform md:-left-[22%]"
          >
            <div className="gilt p-1.5">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={art.mona.src} alt="" loading="lazy" className="h-full w-full origin-[50%_86%] scale-[2.3] object-cover object-[50%_86%]" />
              </div>
            </div>
            <figcaption className="mt-2 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Detail, the hands</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
