import { useRef, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { achievements, skills } from "@/content/portfolio";
import { skillLogos } from "@/content/skill-icons";
import { PageHeader } from "@/components/layout";
import { art } from "@/content/art";
import { Motes } from "@/components/scenes/motes";
import { driftMotes, gsap, playWhileVisible, useScene } from "@/lib/scroll";
import { forward, sfx } from "@/lib/sound";

/*
 * The Toolkit page as a Renaissance study.
 *
 * I. An oak armarium. On wide screens the section pins and scrolling swings
 *    the iron-strapped plank doors open onto a dark interior; a single lamp
 *    under the top of the cabinet switches on and its beam falls down across
 *    the shelves, one shelf per skill group. On phones the doors are left
 *    out and each shelf's contents rise into place as it scrolls in.
 * II. Seals and letters. Each achievement is a parchment letter that slides
 *    in on scroll and has a wax seal stamped onto it.
 */

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
const PARCHMENT: CSSProperties = { background: "radial-gradient(ellipse at 50% 40%, #e6dcc5 0%, #d8cdb6 55%, #b8a784 100%)" };

/** Rendered oak: planks with flat-sawn figure, knots, end splits and scratches. */
const PLANKS = "url(/textures/oak-planks.jpg)";
/** One long board with horizontal grain, for mouldings, shelves and battens. */
const BOARD = "url(/textures/oak-board.jpg)";
/** Old oak darkens; a coat of tone over the texture. */
const TONE = (a: number) => `linear-gradient(rgba(24,13,6,${a}), rgba(24,13,6,${a}))`;
/** A soft raking sheen across waxed wood. */
const SHEEN = "linear-gradient(118deg, transparent 28%, rgba(255,226,180,0.08) 42%, transparent 58%), linear-gradient(180deg, rgba(255,226,180,0.06), transparent 35%, rgba(0,0,0,0.25))";
const boardBg = (shade: string, a = 0.2): CSSProperties => ({
  background: `${shade}, ${TONE(a)}, ${BOARD} center / cover`,
});
const AGE = "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 45%, rgba(0,0,0,0.5) 100%)";
const IRON = "linear-gradient(180deg, #4a4642 0%, #2a2825 35%, #171614 70%, #0d0c0b 100%)";
const RIVET: CSSProperties = { background: "radial-gradient(circle at 35% 30%, #77716a 0%, #2c2a27 55%, #0c0b0a 100%)" };
const ARCH =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M0 100V42C0 20 26 5 50 0C74 5 100 20 100 42V100Z'/%3E%3C/svg%3E\")";
const archMask: CSSProperties = { maskImage: ARCH, WebkitMaskImage: ARCH, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" };
const SHELF = `radial-gradient(ellipse 34% 260% at 50% 0%, rgba(255,222,165,0.32), transparent 70%), linear-gradient(180deg, rgba(255,220,170,0.16) 0, transparent 28%, rgba(0,0,0,0.5) 100%), ${BOARD} center / cover`;
/** Everything outside the lamp's pool sinks into the dark. */
const SHADE = "radial-gradient(ellipse 68% 150% at 50% -10%, transparent 36%, rgba(6,4,3,0.32) 72%, rgba(6,4,3,0.62) 100%)";
const BEAM = "linear-gradient(180deg, rgba(255,224,170,0.22) 0%, rgba(255,224,170,0.08) 55%, rgba(255,224,170,0.025) 100%)";

function Rivet({ className = "" }: { className?: string }) {
  return <span className={`absolute h-[7px] w-[7px] rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.8)] ${className}`} style={RIVET} />;
}

/** Wrought-iron strap hinge running in from the hinge edge, ending in a spear point. */
function Strap({ side, top }: { side: "left" | "right"; top: string }) {
  const fromLeft = side === "left";
  return (
    <span className="absolute h-[18px] w-[86%] [filter:drop-shadow(0_3px_2px_rgba(0,0,0,0.75))]" style={{ top, [fromLeft ? "left" : "right"]: 0 }}>
      <span
        className="absolute inset-0"
        style={{
          background: IRON,
          clipPath: fromLeft
            ? "polygon(0 0, 86% 0, 89% -10%, 100% 50%, 89% 110%, 86% 100%, 0 100%)"
            : "polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 11% 110%, 0 50%, 11% -10%)",
        }}
      />
      {[10, 34, 58, 80].map((x) => (
        <span key={x} className="absolute top-0 h-full" style={{ [fromLeft ? "left" : "right"]: `${x}%` }}>
          <Rivet className="top-[5.5px]" />
        </span>
      ))}
      {/* Hinge knuckle on the outer edge. */}
      <span
        className="absolute -top-[5px] h-[28px] w-[9px] rounded-[3px]"
        style={{ [fromLeft ? "left" : "right"]: "-9px", background: "linear-gradient(90deg, #0d0c0b, #4a4642 45%, #1a1917)" }}
      />
    </span>
  );
}

function Door({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  const painting = left ? { src: art.mona.src, pos: "50% 22%" } : { src: art.painter.src, pos: "50% 30%" };
  const face = "absolute inset-0 overflow-visible [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";
  return (
    <div
      data-door={side}
      aria-hidden
      className={`absolute inset-y-0 z-20 hidden w-1/2 [transform-style:preserve-3d] md:motion-safe:block ${left ? "left-0 origin-left" : "right-0 origin-right"}`}
    >
      {/* Outside: four oak planks, iron straps, a painted panel. */}
      <div className={face}>
        <div
          className="absolute inset-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.75),inset_0_0_24px_rgba(0,0,0,0.45)]"
          style={{
            backgroundImage: `${AGE}, ${SHEEN}, ${TONE(0.22)}, ${PLANKS}`,
            backgroundSize: "100% 100%, 100% 100%, 100% 100%, 200% 100%",
            backgroundPosition: `0 0, 0 0, 0 0, ${left ? "0%" : "100%"} 0`,
          }}
        />
        <Strap side={side} top="9%" />
        <Strap side={side} top="calc(91% - 18px)" />

        {/* Painted panel in an iron-bound pointed arch. */}
        <div className="absolute left-[19%] top-[19%] h-[47%] w-[62%] [filter:drop-shadow(0_6px_8px_rgba(0,0,0,0.7))]">
          <div className="absolute inset-0" style={{ ...archMask, background: IRON }} />
          <div className="absolute inset-[5px]" style={{ ...archMask, background: "#120d09" }} />
          <img
            src={painting.src}
            alt=""
            className="absolute inset-[8px] h-[calc(100%-16px)] w-[calc(100%-16px)] object-cover [filter:sepia(0.15)_brightness(0.88)]"
            style={{ ...archMask, objectPosition: painting.pos }}
          />
        </div>

        {/* Carved, gilded inscription. */}
        <p className="absolute inset-x-0 top-[70%] text-center font-display text-[clamp(1.3rem,3.2vh,2.1rem)] font-bold italic leading-none text-[#c2a265] [text-shadow:0_-1px_0_rgba(0,0,0,0.9),0_1px_0_rgba(255,214,160,0.18)]">
          {left ? "Tools of" : "the trade"}
        </p>

        {/* Lock plate on the meeting edge: keyhole on the left, drop ring on the right. */}
        <span
          className={`absolute top-1/2 h-[74px] w-[38px] -translate-y-1/2 rounded-[4px] shadow-[0_3px_4px_rgba(0,0,0,0.7)] ${left ? "right-[6px]" : "left-[6px]"}`}
          style={{ background: IRON }}
        >
          <Rivet className="left-[4px] top-[4px]" />
          <Rivet className="right-[4px] top-[4px]" />
          <Rivet className="bottom-[4px] left-[4px]" />
          <Rivet className="bottom-[4px] right-[4px]" />
          {left ? (
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <span className="block h-[9px] w-[9px] rounded-full bg-black" />
              <span className="mx-auto -mt-[2px] block h-[11px] w-[5px] bg-black [clip-path:polygon(20%_0,80%_0,100%_100%,0_100%)]" />
            </span>
          ) : (
            <span className="absolute left-1/2 top-[22px] h-[26px] w-[26px] -translate-x-1/2 rounded-full border-[3px] border-[#2a2825] shadow-[0_2px_2px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.12)]" />
          )}
        </span>
      </div>

      {/* The door's thickness, seen on its meeting edge once it swings. */}
      <div
        className={`absolute inset-y-0 w-[14px] ${left ? "right-0 origin-right [transform:rotateY(-90deg)]" : "left-0 origin-left [transform:rotateY(90deg)]"}`}
        style={{ background: `linear-gradient(90deg, rgba(0,0,0,0.5), transparent 40%, rgba(0,0,0,0.5)), ${TONE(0.35)}, ${PLANKS} 30% 0 / auto 100%` }}
      />

      {/* Inside of the door: planks held by two battens. */}
      <div className={`${face} [transform:rotateY(180deg)_translateZ(14px)]`}>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `${AGE}, ${TONE(0.5)}, ${PLANKS}`,
            backgroundSize: "100% 100%, 100% 100%, 200% 100%",
            backgroundPosition: `0 0, 0 0, ${left ? "100%" : "0%"} 0`,
          }}
        />
        {["12%", "78%"].map((t) => (
          <span
            key={t}
            className="absolute inset-x-[6%] h-[9%] shadow-[0_6px_8px_rgba(0,0,0,0.6)]"
            style={{ top: t, ...boardBg("linear-gradient(180deg, rgba(255,220,170,0.1), transparent 30%, rgba(0,0,0,0.45))", 0.45) }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ToolkitPage() {
  const cabRef = useRef<HTMLElement>(null);
  const sealsRef = useRef<HTMLElement>(null);

  useScene(cabRef, ({ desktop, reduce }) => {
    const q = gsap.utils.selector(cabRef);
    const goods = q("[data-goods]");
    if (reduce) return;

    if (!desktop) {
      goods.forEach((el) =>
        gsap.fromTo(
          el,
          { y: 22, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 65%", scrub: 1 } },
        ),
      );
      return;
    }

    gsap.set(goods, { autoAlpha: 0, y: 14 });
    gsap.set(q("[data-lamp]"), { opacity: 0 });
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { id: "cabinet", trigger: cabRef.current, start: "top top", end: "+=190%", pin: true, scrub: 1, anticipatePin: 1 },
      })
      .fromTo(q("[data-cabinet]"), { scale: 0.94 }, { scale: 1, duration: 1.5, ease: "power2.out" }, 0)
      .to(q("[data-door=left]"), { rotationY: -112, duration: 1.3, ease: "power2.inOut" }, 0.2)
      .to(q("[data-door=right]"), { rotationY: 112, duration: 1.3, ease: "power2.inOut" }, 0.2)
      .call(forward("cabinet", sfx.creak), [], 0.22)
      // As the doors part the lamp catches with a stutter and the shelves come out of the dark.
      .to(q("[data-lamp]"), { keyframes: { opacity: [0, 0.8, 0.15, 0.6, 1] }, duration: 0.4 }, 0.5)
      .to(q("[data-dark]"), { opacity: 0, duration: 0.5 }, 0.6)
      .to(goods, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.1, ease: "power2.out" }, 0.7)
      .to({}, { duration: 0.5 });
  });

  useScene(sealsRef, ({ reduce }) => {
    const q = gsap.utils.selector(sealsRef);
    const M = reduce ? 0 : 1;
    if (!reduce) playWhileVisible(sealsRef.current!, driftMotes(q("[data-mote]")));
    q("[data-letter]").forEach((el, i) => {
      const seal = el.querySelector("[data-seal]");
      gsap
        .timeline({ scrollTrigger: { id: `seal-${i}`, trigger: el, start: "top 95%", end: "top 55%", scrub: reduce ? true : 1 } })
        .fromTo(el, { y: 90 * M, rotate: (i % 2 ? 5 : -5) * M, autoAlpha: 0 }, { y: 0, rotate: (i % 2 ? 0.8 : -0.8) * M, autoAlpha: 1, duration: 1, ease: "power2.out" })
        // The seal is pressed down: large and faint, then hard onto the paper.
        .fromTo(seal, { scale: 1 + 1.4 * M, rotate: -40 * M, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.45, ease: "power4.in" }, 0.6)
        .call(forward(`seal-${i}`, sfx.seal), [], 1.03)
        .fromTo(el, { x: 0 }, { x: 2 * M, duration: 0.05, yoyo: true, repeat: 3 }, 1.05);
    });
  });

  return (
    <>
      <PageHeader
        label="Toolkit"
        art={{ ...art.mona, position: "50% 25%" }}
        title="Tools of the trade"
        intro="What I reach for when building AI systems, data pipelines and the web apps around them, plus the certificates and hackathons along the way."
      />

      {/* I. The armarium. */}
      <section
        ref={cabRef}
        className="relative flex items-center justify-center overflow-hidden py-16 md:min-h-[640px] md:py-0 md:pt-[52px] md:motion-safe:h-[100svh] md:motion-reduce:py-28"
        aria-labelledby="cabinet-title"
      >
        <h2 id="cabinet-title" className="sr-only">
          Skills
        </h2>

        <div className="relative mb-14 mt-16 w-full px-8 md:my-0 md:w-auto md:px-0">
          <div
            data-cabinet
            className="relative [--fr:10px] md:h-[var(--cab-h)] md:w-[min(1080px,80vw,calc(var(--cab-h)*1.9))] md:[--fr:18px]"
            style={{ "--cab-h": "min(540px, 64svh)", perspective: "1800px" } as CSSProperties}
          >
            {/* Floor shadow. */}
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-[64px] left-[-6%] right-[-6%] h-[40px]"
              style={{ background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.75), transparent 70%)" }}
            />

            {/* Carcass. */}
            <div
              aria-hidden
              className="absolute shadow-[inset_0_0_0_1px_rgba(0,0,0,0.6),inset_0_1px_0_1px_rgba(255,214,160,0.06),0_40px_60px_-30px_rgba(0,0,0,0.9)]"
              style={{ inset: "calc(var(--fr) * -1)", background: `${AGE}, ${SHEEN}, ${TONE(0.3)}, ${PLANKS} 40% 0 / cover` }}
            />

            {/* Cornice: cap, cove, a carved frieze, dentils. */}
            <div
              className="absolute flex flex-col"
              style={{ bottom: "calc(100% + var(--fr))", left: "calc(var(--fr) * -1 - 14px)", right: "calc(var(--fr) * -1 - 14px)" }}
            >
              <span className="h-[9px] shadow-[0_-1px_0_rgba(255,214,160,0.14)]" style={boardBg("linear-gradient(180deg, rgba(255,220,170,0.22), transparent 45%, rgba(0,0,0,0.5))")} />
              <span className="mx-[6px] h-[9px]" style={boardBg("linear-gradient(180deg, rgba(0,0,0,0.75), rgba(0,0,0,0.2) 60%, rgba(255,220,170,0.12))")} />
              <span
                className="mx-[10px] flex h-[20px] items-center justify-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.5)]"
                style={boardBg("linear-gradient(180deg, rgba(0,0,0,0.35), transparent 30%, rgba(0,0,0,0.35))", 0.3)}
              >
                <span className="text-[9px] font-semibold uppercase tracking-[0.42em] text-[#c2a265] [text-shadow:0_-1px_0_rgba(0,0,0,0.9)] md:text-[10px]">
                  ✦ Armarium · the cabinet of tools ✦
                </span>
              </span>
              <span
                className="mx-[10px] h-[7px]"
                style={{ background: "repeating-linear-gradient(90deg, #4a3522 0 9px, #140e09 9px 15px)" }}
                aria-hidden
              />
            </div>

            {/* Plinth on two bun feet. */}
            <div
              aria-hidden
              className="absolute h-[22px]"
              style={{
                top: "calc(100% + var(--fr))",
                left: "calc(var(--fr) * -1 - 8px)",
                right: "calc(var(--fr) * -1 - 8px)",
                background: `linear-gradient(180deg, rgba(255,220,170,0.2) 0%, transparent 25%, rgba(0,0,0,0.55) 100%), ${TONE(0.25)}, ${BOARD} center / cover`,
              }}
            >
              {["left-[5%]", "right-[5%]"].map((c) => (
                <span key={c} className={`absolute top-full h-[14px] w-[56px] rounded-b-[50%] ${c}`} style={{ background: "linear-gradient(180deg, #2a1d13, #120c08)" }} />
              ))}
            </div>

            {/* Interior. */}
            <div className="relative overflow-hidden md:absolute md:inset-0" style={{ background: `${TONE(0.62)}, ${PLANKS} 0 0 / auto 100%` }}>
              <div className="relative flex flex-col px-5 pt-6 md:h-full md:px-10 md:pt-6">
                {skills.map((g, i) => (
                  <div key={g.group} className="relative flex flex-col justify-end pt-7 md:flex-1 md:pt-0">
                    <div data-goods className="flex flex-col items-center pb-2 text-center">
                      <h3 className="flex items-baseline gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">
                        <span className="font-display text-[16px] font-bold normal-case italic tracking-normal text-gold">{ROMAN[i]}.</span>
                        {g.group}
                      </h3>
                      {/* Each tool stands on the shelf: its logo, and its name beneath. */}
                      <ul className="mt-1.5 flex flex-wrap items-end justify-center gap-x-2 gap-y-2 md:gap-x-[clamp(1rem,2.2vw,2rem)]">
                        {g.items.map((s) => {
                          const logo = skillLogos[s];
                          const Icon = logo?.icon;
                          return (
                            <li key={s} className="flex w-[78px] flex-col items-center gap-1 md:w-auto md:min-w-[58px] md:gap-0.5">
                              {Icon && (
                                <Icon
                                  aria-hidden
                                  className="h-7 w-7 [filter:drop-shadow(0_3px_3px_rgba(0,0,0,0.75))] md:h-[clamp(1.2rem,2.9vh,1.9rem)] md:w-[clamp(1.2rem,2.9vh,1.9rem)]"
                                  style={{ color: logo.color }}
                                />
                              )}
                              <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.08em] md:tracking-[0.12em] text-ivory/85 [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]">
                                {s}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    {/* The shelf board. */}
                    <span
                      aria-hidden
                      className="-mx-5 block h-[12px] shadow-[0_10px_14px_-6px_rgba(0,0,0,0.85)] md:-mx-10"
                      style={{ background: SHELF }}
                    />
                  </div>
                ))}
              </div>

              {/* Light: shade outside the pool, the beam, the lamp, the depth of the walls. */}
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0 hidden md:block" style={{ background: SHADE }} />
                <div data-lamp className="absolute inset-0 mix-blend-screen [filter:blur(10px)]">
                  <div className="absolute inset-0" style={{ clipPath: "polygon(46% 0, 54% 0, 90% 100%, 10% 100%)", background: BEAM }} />
                </div>
                <span className="absolute inset-0 shadow-[inset_34px_0_40px_-22px_rgba(0,0,0,0.9),inset_-34px_0_40px_-22px_rgba(0,0,0,0.9),inset_0_26px_30px_-18px_rgba(0,0,0,0.95)]" />
                {/* The lamp hood, with the lit slit beneath it. */}
                <span
                  className="absolute left-1/2 top-0 h-[12px] w-[64px] -translate-x-1/2 [clip-path:polygon(0_0,100%_0,82%_100%,18%_100%)]"
                  style={{ background: IRON }}
                />
                <span data-lamp className="absolute left-1/2 top-[12px] h-[2px] w-[34px] -translate-x-1/2 rounded-full bg-[#ffe3ad]" />
                <div data-dark className="absolute inset-0 hidden bg-[#070504] md:motion-safe:block" />
              </div>
            </div>

            <Door side="left" />
            <Door side="right" />
          </div>
        </div>

        <p className="absolute bottom-[2.5svh] left-0 right-0 hidden text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground md:motion-safe:block">
          ✦ Scroll to open the cabinet ✦
        </p>
      </section>

      {/* II. Seals and letters. */}
      <section ref={sealsRef} className="relative overflow-hidden pb-24 pt-20 md:pb-32" aria-labelledby="honours-title">
        <Motes spots={[[8, 20], [92, 30], [20, 80], [80, 76], [50, 6]]} />
        <div className="container relative mx-auto px-5 md:px-10">
          <p className="kicker justify-center">Honours</p>
          <h2 id="honours-title" className="mt-4 text-center font-display text-5xl font-medium leading-[1] text-ivory md:text-6xl">
            Seals <span className="italic text-parchment">&amp; letters</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-center text-[15px] leading-relaxed text-ivory/70">
            Hackathons, contests and certificates, each one sealed.
          </p>

          <ul className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((a) => (
              <li key={a.title} data-letter className="relative">
                <div
                  className="relative min-h-[11rem] px-7 pb-7 pt-8 text-obsidian shadow-[0_30px_50px_-25px_rgba(0,0,0,0.9)] transition-transform duration-500 hover:-translate-y-1.5 hover:rotate-[0.6deg]"
                  style={PARCHMENT}
                >
                  <span aria-hidden className="absolute inset-[8px] border border-burgundy/25" />
                  <p className="text-[10px] uppercase tracking-[0.28em] text-bronze">Litterae</p>
                  <h3 className="mt-2 pr-14 font-display text-[1.55rem] font-semibold leading-[1.1] text-burgundy">{a.title}</h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-obsidian/80">{a.detail}</p>
                </div>
                {/* The wax seal. */}
                <span
                  data-seal
                  aria-hidden
                  className="absolute -right-3 -top-5 grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
                  style={{
                    background: "radial-gradient(circle at 35% 30%, #8c3a32 0%, #5e211c 45%, #3a1310 100%)",
                    borderRadius: "48% 52% 50% 50% / 52% 48% 52% 48%",
                  }}
                >
                  <span className="grid h-[3.3rem] w-[3.3rem] place-items-center rounded-full border border-[#2a0d0b]/70 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),inset_0_-1px_2px_rgba(255,180,160,0.25)]">
                    <span className="font-display text-2xl font-semibold italic text-[#c98a7c] [text-shadow:0_-1px_0_rgba(0,0,0,0.6)]">
                      {a.title.charAt(0)}
                    </span>
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-20 flex flex-wrap justify-center gap-3">
            <Link href="/work" className="btn-line">
              See the work <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/contact" className="btn-gold">
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
