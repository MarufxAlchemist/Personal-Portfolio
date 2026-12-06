import { useRef } from "react";
import { projects } from "@/content/portfolio";
import { PageHeader } from "@/components/layout";
import { art } from "@/content/art";
import { ProjectCard, cardArtFor } from "@/components/scenes/project-card";
import { Motes } from "@/components/scenes/motes";
import { driftMotes, gsap, playWhileVisible, sway, useScene } from "@/lib/scroll";

/*
 * The Work page uses the same Renaissance cards as the home page. Scrolling
 * down deals them in: on wide screens they slide in from the right one after
 * another and settle into a fanned row; on phones each card slides in from
 * alternate sides as it arrives. Turn any card over to read the project.
 */

export default function WorkPage() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, ({ desktop, reduce }) => {
    const q = gsap.utils.selector(ref);
    const M = reduce ? 0 : 1;
    const cards = q("[data-w=card]");

    if (!reduce) {
      playWhileVisible(ref.current!, [sway(q("[data-w=glow]"), { scale: 1.1, opacity: 0.7 }, 4.5), ...driftMotes(q("[data-mote]"))]);
    }

    if (!desktop) {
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
      scrollTrigger: { trigger: q("[data-w=deck]")[0], start: "top 92%", end: "top 22%", scrub: reduce ? true : 1, invalidateOnRefresh: true },
    });
    cards.forEach((el, i) => {
      const slot = i - (cards.length - 1) / 2; // -1, 0, 1
      tl.fromTo(
        el,
        { x: () => innerWidth * (0.55 - slot * 0.18) * M, y: 180 * M, rotate: 24 * M, rotationY: -55 * M, autoAlpha: 0 },
        { x: 0, y: Math.abs(slot) * 18 * M, rotate: slot * 3.5 * M, rotationY: 0, autoAlpha: 1, duration: 1, ease: "power3.out" },
        i * 0.4,
      );
    });
    tl.fromTo(q("[data-w=hint]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 1.1);
  });

  return (
    <>
      <PageHeader
        label="Work"
        art={{ ...art.bust, position: "50% 30%" }}
        title="Projects so far"
        intro="Real-time astronomy, systemic risk and full-stack web. Turn a card over to read about the project; every case study opens a working demo: the risk engine runs its real simulation in your browser, and the others replay how the product behaves with sample data."
      />

      <section ref={ref} className="relative overflow-hidden pb-24 pt-20 md:pb-32 md:pt-24" aria-label="Projects">
        <div
          data-w="glow"
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{ background: "radial-gradient(ellipse 45% 50% at 50% 45%, rgba(117,96,61,0.3), transparent 72%)" }}
        />
        <Motes spots={[[12, 30], [24, 70], [38, 20], [50, 82], [62, 26], [76, 66], [88, 34], [30, 48], [70, 50], [55, 12]]} />

        <div
          data-w="deck"
          className="relative mx-auto grid max-w-6xl justify-items-center gap-14 px-5 md:grid-cols-2 md:gap-10 md:px-10 lg:grid-cols-3 lg:gap-12"
        >
          {projects.map((p, i) => (
            <div
              key={p.id}
              data-w="card"
              className={`relative aspect-[1/1.45] w-[min(84vw,330px)] md:w-full md:max-w-[330px] ${i === projects.length - 1 ? "md:col-span-2 lg:col-span-1" : ""}`}
              style={{ zIndex: i === 1 ? 2 : 1 }}
            >
              <ProjectCard project={p} art={cardArtFor(p.id)} order={i} />
            </div>
          ))}
        </div>

        <p data-w="hint" className="relative mt-14 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground md:mt-16">
          ✦ Select a card to turn it over ✦
        </p>
      </section>
    </>
  );
}
