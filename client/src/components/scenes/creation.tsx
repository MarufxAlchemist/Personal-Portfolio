import { useRef } from "react";
import { Link } from "wouter";
import { ArrowUpRight, Mail } from "lucide-react";
import { art } from "@/content/art";
import { profile } from "@/content/portfolio";
import { driftMotes, gsap, playWhileVisible, sway, useScene } from "@/lib/scroll";
import { Motes } from "./motes";

/*
 * Scene VI, the finale. Adam and God are cut-outs of The Creation of Adam
 * (creation-adam.png / creation-god.png, background removed), placed in the
 * painting's original 1200×700 frame so their fingers line up exactly.
 *
 * Scroll: the figures sweep in from opposite sides and meet; a flash marks
 * the touch; then the group rises and the contact details take the lower
 * half of the screen. Ambient: both bodies breathe, each rotating about its
 * own fingertip, so the hands hover almost-touching while the figures move.
 */

// Boxes of the two cut-outs inside the 1200×700 frame, in %.
export const ADAM = { left: 0.5, top: 34.14, width: 49.08, height: 63.43, origin: "100% 18%" };
export const GOD = { left: 49.83, top: 1.43, width: 50.17, height: 85.86, origin: "0% 50.7%" };
const TOUCH = { x: 49.35, y: 45.3 };

const motes: [number, number][] = [
  [30, 40], [38, 58], [44, 34], [52, 62], [57, 42], [63, 55], [70, 38], [47, 50], [35, 30], [66, 28],
];

export function Creation() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ desktop, reduce }) => {
    const q = gsap.utils.selector(ref);
    const M = reduce ? 0 : 1;

    gsap.set(q("[data-t]"), { autoAlpha: 0, y: 30 * M });
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "creation",
          trigger: ref.current,
          start: "top top",
          end: desktop ? "+=260%" : "+=220%",
          pin: true,
          scrub: reduce ? true : 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      .fromTo(q("[data-c=ceiling]"), { opacity: 0.18, yPercent: 8 * M }, { opacity: 0.38, yPercent: 0, duration: 3.6 }, 0)
      .fromTo(q("[data-c=glow]"), { opacity: 0 }, { opacity: 1, duration: 3 }, 0.4)
      .fromTo(
        q("[data-c=adam]"),
        { x: () => -0.3 * innerWidth * M, yPercent: 12 * M, rotate: -6 * M, autoAlpha: 0.55 },
        { x: 0, yPercent: 0, rotate: 0, autoAlpha: 1, duration: 3.6, ease: "power3.out" },
        0,
      )
      .fromTo(
        q("[data-c=god]"),
        { x: () => 0.3 * innerWidth * M, yPercent: -14 * M, rotate: 8 * M, scale: 1 + 0.12 * M, autoAlpha: 0.55 },
        { x: 0, yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 3.6, ease: "power3.out" },
        0.15,
      )
      // The touch.
      .fromTo(q("[data-c=spark]"), { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.25, duration: 0.6, ease: "power2.out" }, 3.4)
      .to(q("[data-c=spark]"), { opacity: 0.55, scale: 1, duration: 0.9 }, 4)
      .fromTo(q("[data-c=ring]"), { opacity: 0.9, scale: 1 - 0.8 * M }, { opacity: 0, scale: 1 + 2.2 * M, duration: 1.4, ease: "power2.out" }, 3.45)
      // Make room: the group rises and the contact details come up beneath it.
      .to(
        q("[data-c=group]"),
        { y: () => (desktop ? -0.2 : -0.2) * innerHeight * (reduce ? 0 : 1), scale: desktop ? 0.66 : 0.74, duration: 1.8, ease: "power2.inOut" },
        4.4,
      )
      .to(q("[data-t]"), { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.18, ease: "power2.out" }, 5.2)
      .to({}, { duration: 1 });

    if (!reduce) {
      playWhileVisible(ref.current!, [
        sway(q("[data-amb=adam]"), { rotate: 1.6, y: 4 }, 4.6),
        sway(q("[data-amb=god]"), { rotate: -1.4, y: -5 }, 5.4, 0.8),
        sway(q("[data-amb=ceiling]"), { xPercent: -3, scale: 1.06 }, 14),
        sway(q("[data-c=sparkCore]"), { scale: 1.35, opacity: 0.6 }, 1.6),
        ...driftMotes(q("[data-mote]")),
      ]);
    }
  });

  return (
    <section
      id="scene-creation"
      ref={ref}
      className="relative h-[100svh] min-h-[600px] overflow-hidden bg-obsidian"
      aria-labelledby="creation-title"
    >
      {/* A baroque ceiling, fading into the dark. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[62%] overflow-hidden"
        style={{ maskImage: "linear-gradient(to bottom, black 10%, transparent 100%)", WebkitMaskImage: "linear-gradient(to bottom, black 10%, transparent 100%)" }}
      >
        <div data-c="ceiling" className="absolute inset-0 opacity-0">
          <img
            data-amb="ceiling"
            src={art.fresco.src}
            alt=""
            width={art.fresco.width}
            height={art.fresco.height}
            loading="lazy"
            className="h-full w-full object-cover object-[50%_8%]"
          />
        </div>
      </div>
      <div
        data-c="glow"
        aria-hidden
        className="absolute inset-0 opacity-0"
        style={{ background: "radial-gradient(ellipse 42% 38% at 50% 44%, rgba(180,154,101,0.16), transparent 70%)" }}
      />
      <Motes spots={motes} />

      {/* The figures, in the painting's own frame so the fingertips line up. */}
      <div className="absolute left-1/2 top-1/2 w-[165vw] -translate-x-1/2 -translate-y-1/2 md:w-[min(92vw,122svh)]">
        <div data-c="group" className="relative will-change-transform" style={{ aspectRatio: "1200 / 700" }}>
          {([
            ["adam", ADAM, "/art/creation-adam.png", 589, 444, "Adam, reclining, reaches out his hand"],
            ["god", GOD, "/art/creation-god.png", 602, 601, "God, carried by angels in a red mantle, reaches back"],
          ] as const).map(([key, box, src, w, h, alt]) => (
            <div
              key={key}
              data-c={key}
              className="absolute will-change-transform"
              style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%`, transformOrigin: box.origin }}
            >
              <img
                data-amb={key}
                src={src}
                alt={alt}
                width={w}
                height={h}
                loading="lazy"
                className="h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]"
                style={{
                  transformOrigin: box.origin,
                  // The painting itself is cropped at God's right edge: let that side dissolve into the dark.
                  ...(key === "god"
                    ? {
                        maskImage: "linear-gradient(to left, transparent 0%, black 30%), linear-gradient(to top, transparent 0%, black 16%)",
                        WebkitMaskImage: "linear-gradient(to left, transparent 0%, black 30%), linear-gradient(to top, transparent 0%, black 16%)",
                        maskComposite: "intersect",
                        WebkitMaskComposite: "source-in",
                      }
                    : {}),
                }}
              />
            </div>
          ))}

          <div
            aria-hidden
            className="pointer-events-none absolute h-[26%] w-[15%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${TOUCH.x}%`, top: `${TOUCH.y}%` }}
          >
            <div data-c="spark" className="absolute inset-0 opacity-0 mix-blend-screen">
              <div
                data-c="sparkCore"
                className="absolute inset-0"
                style={{ background: "radial-gradient(closest-side, rgba(255,246,225,0.95), rgba(180,154,101,0.45) 40%, transparent)" }}
              />
            </div>
            <div data-c="ring" className="absolute inset-[22%] rounded-full border border-gold/80 opacity-0" />
          </div>

          <p className="placard absolute -bottom-2 left-1/2 hidden w-max -translate-x-1/2 md:block">After {art.creation.caption}</p>
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-[5svh] mx-auto max-w-3xl text-center md:bottom-[6svh]">
        <p data-t className="kicker justify-center">
          VI · Creation
        </p>
        <h2 id="creation-title" data-t className="mt-4 font-display text-[2.4rem] font-medium leading-[1.02] text-ivory md:text-[3.6rem]">
          Let&apos;s work on <span className="italic text-parchment">something together</span>
        </h2>
        <p data-t className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-ivory/70">
          {profile.status}, or a good conversation about models and uncertainty. The quickest way to reach me is email.
        </p>
        <a
          data-t
          href={`mailto:${profile.email}`}
          className="mt-5 inline-flex items-center gap-3 border-b border-gold/40 pb-1 font-display text-2xl text-ivory transition hover:border-gold hover:text-gold md:text-[1.75rem]"
        >
          <Mail className="h-5 w-5 text-gold" aria-hidden />
          {profile.email}
        </a>
        <div data-t className="mt-6 flex flex-wrap justify-center gap-2.5 md:gap-3">
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="btn-line">
            LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="btn-line">
            GitHub <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a href={profile.links.resume} target="_blank" rel="noreferrer" className="btn-gold">
            Résumé
          </a>
          <Link href="/contact" className="btn-line">
            Contact page
          </Link>
        </div>
      </div>
    </section>
  );
}
