import { useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { journey, type JourneyStop } from "@/content/portfolio";
import { PageHeader } from "@/components/layout";
import { art } from "@/content/art";
import { Motes } from "@/components/scenes/motes";
import { driftMotes, flicker, gsap, playWhileVisible, useScene } from "@/lib/scroll";
import { forward, sfx } from "@/lib/sound";

/*
 * The Journey page as an illuminated chronicle. On wide screens a book is
 * pinned in candlelight: scrolling opens the leather cover, then turns one
 * leaf per stop, oldest first, so each spread pairs an illuminated
 * miniature (left) with the manuscript entry (right). On phones, and for
 * reduced motion, the same pages are laid out one after another and tip
 * down flat as they scroll in.
 */

// Chronological: the chronicle starts at the beginning.
const stops = [...journey].reverse();

const PARCHMENT: CSSProperties = {
  background: "radial-gradient(ellipse at 50% 45%, #e6dcc5 0%, #d8cdb6 55%, #b8a784 100%)",
};

function roman(n: number) {
  const map: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of map) while (n >= v) (out += s), (n -= v);
  return out;
}
const yearOf = (s: JourneyStop) => Number(s.period.match(/\d{4}/)?.[0] ?? 0);

/** Which painting illuminates each stop. */
const miniature: Record<string, { src: string; position: string; multiply?: boolean; fit?: "contain" }> = {
  MCASC: { src: art.creation.src, position: "49% 42%" },
  PVPIT: { src: art.painter.src, position: "50% 30%" },
  SIH: { src: art.knight.src, position: "50% 50%", multiply: true, fit: "contain" },
  UIDAI: { src: art.bust.src, position: "50% 28%" },
  NJU: { src: art.fresco.src, position: "50% 12%" },
};

function Corners({ tone }: { tone: string }) {
  const c = `pointer-events-none absolute h-6 w-6 ${tone}`;
  const path = <path d="M2 38 V14 Q2 2 14 2 H38" fill="none" stroke="currentColor" strokeWidth="1.2" />;
  return (
    <>
      <svg viewBox="0 0 40 40" className={`${c} left-3 top-3`} aria-hidden>{path}</svg>
      <svg viewBox="0 0 40 40" className={`${c} right-3 top-3 -scale-x-100`} aria-hidden>{path}</svg>
      <svg viewBox="0 0 40 40" className={`${c} bottom-3 left-3 -scale-y-100`} aria-hidden>{path}</svg>
      <svg viewBox="0 0 40 40" className={`${c} bottom-3 right-3 -scale-100`} aria-hidden>{path}</svg>
    </>
  );
}

/** Left-hand page: an illuminated miniature with the year in Roman numerals. */
function MiniaturePage({ stop, folio }: { stop: JourneyStop; folio: number }) {
  const m = miniature[stop.short] ?? { src: art.ship.src, position: "50% 40%" };
  const now = stop.badge === "Now";
  return (
    <div className="relative flex h-full flex-col items-center px-[8%] py-[7%] text-center text-obsidian" style={PARCHMENT}>
      <span aria-hidden className="absolute inset-[10px] border border-burgundy/25" />
      <Corners tone="text-burgundy/50" />
      <p className="text-[10px] uppercase tracking-[0.3em] text-bronze">Folio {roman(folio)}</p>
      <p className="mt-2 font-display text-[clamp(1.8rem,3.4vh,2.6rem)] font-semibold leading-none tracking-[0.06em] text-burgundy">
        {now ? "Nunc" : roman(yearOf(stop))}
      </p>
      {now && <p className="font-display text-sm italic text-bronze">{roman(yearOf(stop))}, and onwards</p>}
      <div className="relative mt-[5%] min-h-0 w-[78%] flex-1 overflow-hidden rounded-t-full border border-bronze/60 p-1.5">
        <div className="h-full w-full overflow-hidden rounded-t-full" style={PARCHMENT}>
          <img
            src={m.src}
            alt=""
            loading="lazy"
            className={`h-full w-full ${m.fit === "contain" ? "object-contain" : "object-cover"} ${m.multiply ? "mix-blend-multiply" : ""}`}
            style={{ objectPosition: m.position }}
          />
        </div>
      </div>
      <p className="mt-[5%] font-display text-xl italic text-obsidian/80">{stop.short}</p>
      <p className="mt-1 text-[10px] uppercase tracking-[0.28em] text-burgundy/80">{stop.kind}</p>
    </div>
  );
}

/** Right-hand page: the manuscript entry. */
function EntryPage({ stop, page }: { stop: JourneyStop; page: number }) {
  return (
    <div className="relative flex h-full flex-col px-[9%] py-[8%] text-obsidian" style={PARCHMENT}>
      <span aria-hidden className="absolute inset-[10px] border border-burgundy/25" />
      <Corners tone="text-burgundy/50" />
      <p className="text-center text-[10px] uppercase tracking-[0.3em] text-bronze">The chronicle · {stop.period}</p>
      <h3 className="mt-[6%] font-display text-[clamp(1.5rem,3.3vh,2.2rem)] font-semibold leading-[1.05] text-burgundy">{stop.place}</h3>
      <p className="mt-1.5 font-display text-[clamp(1rem,2.1vh,1.2rem)] italic text-obsidian/80">{stop.role}</p>
      <span aria-hidden className="my-[5%] flex items-center gap-3 text-bronze">
        <span className="h-px flex-1 bg-bronze/40" />✦<span className="h-px flex-1 bg-bronze/40" />
      </span>
      <p className="text-[clamp(13px,1.85vh,15px)] leading-[1.6] text-obsidian/85">
        <span className="float-left mr-2 mt-1 font-display text-[3.4em] font-semibold leading-[0.75] text-burgundy">{stop.text.charAt(0)}</span>
        {stop.text.slice(1)}
      </p>
      {stop.tags && (
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-4" aria-label="Tags">
          {stop.tags.map((t) => (
            <li key={t} className="border border-burgundy/35 px-1.5 py-0.5 font-mono text-[10px] text-burgundy">
              {t}
            </li>
          ))}
        </ul>
      )}
      <p className={`${stop.tags ? "mt-4" : "mt-auto"} text-center font-display text-sm italic text-bronze`}>— {page} —</p>
    </div>
  );
}

function Cover() {
  return (
    <div
      className="relative flex h-full flex-col items-center justify-center rounded-r-md px-[10%] text-center"
      style={{ background: "radial-gradient(ellipse at 40% 35%, #5c2f2a 0%, #472522 45%, #2a1513 100%)" }}
    >
      <span aria-hidden className="absolute inset-[14px] rounded-sm border border-gold/50" />
      <span aria-hidden className="absolute inset-[20px] rounded-sm border border-gold/25" />
      <Corners tone="text-gold/70" />
      <p className="text-[10px] uppercase tracking-[0.36em] text-gold/80">Liber vitae</p>
      <div className="mt-6 h-[34%] w-[56%] overflow-hidden rounded-full border-2 border-gold/60 p-1 shadow-[0_0_30px_rgba(180,154,101,0.25)]">
        <img src={art.ship.src} alt="" className="h-full w-full rounded-full object-cover object-[50%_40%]" />
      </div>
      <p className="mt-7 font-display text-[clamp(1.8rem,4vh,2.8rem)] leading-none text-parchment">The Chronicle</p>
      <p className="mt-2 font-display text-lg italic text-gold">of Maruf Nadaf</p>
      <p className="mt-6 text-[10px] tracking-[0.36em] text-gold/70">
        {roman(yearOf(stops[0]))} — {roman(yearOf(stops[stops.length - 1]))}
      </p>
    </div>
  );
}

/** A turning leaf: front is a right-hand page, back becomes the next left-hand page. */
function Leaf({ front, back, z }: { front: ReactNode; back: ReactNode; z: number }) {
  const face = "absolute inset-0 overflow-hidden [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";
  return (
    <div data-leaf className="absolute inset-y-0 right-0 w-1/2 origin-left [transform-style:preserve-3d]" style={{ zIndex: z }}>
      <div className={`${face} rounded-r-sm shadow-[4px_0_12px_rgba(0,0,0,0.25)]`}>
        {front}
        <div data-shade="front" aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/50 to-black/0 opacity-0" />
      </div>
      <div className={`${face} rounded-l-sm [transform:rotateY(180deg)]`}>
        {back}
        <div data-shade="back" aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/50 to-black/0 opacity-0" />
      </div>
    </div>
  );
}

export default function JourneyPage() {
  const ref = useRef<HTMLElement>(null);
  const flowRef = useRef<HTMLElement>(null);

  // The book (wide screens, motion allowed).
  useScene(ref, ({ desktop, reduce }) => {
    if (!desktop || reduce) return;
    const q = gsap.utils.selector(ref);
    const leaves = q("[data-leaf]");
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "chronicle",
        trigger: ref.current,
        start: "top top",
        end: `+=${leaves.length * 95 + 40}%`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
      },
    });
    // Closed, the book sits centred on its cover; it slides over as the cover opens.
    tl.fromTo(q("[data-book]"), { xPercent: -25, rotateX: 8, scale: 0.94 }, { xPercent: 0, rotateX: 0, scale: 1, duration: 1, ease: "power2.inOut" }, 0)
      .fromTo(q("[data-open]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.45);
    leaves.forEach((leaf, i) => {
      const at = i === 0 ? 0 : 1.4 + (i - 1) * 1.45;
      const shadeF = leaf.querySelector("[data-shade=front]");
      const shadeB = leaf.querySelector("[data-shade=back]");
      tl.to(leaf, { rotationY: -180, duration: 1, ease: "power2.inOut" }, at)
        // The cover falls open with a thump; each page after it rustles over.
        .call(forward("chronicle", i === 0 ? sfx.cover : sfx.page), [], at + 0.15)
        .to(shadeF, { opacity: 1, duration: 0.5, ease: "power1.in" }, at)
        .fromTo(shadeB, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.out" }, at + 0.5)
        // Once past upright, the leaf belongs to the left-hand stack, newest on top.
        .set(leaf, { zIndex: 20 + i }, at + 0.5);
    });
    tl.fromTo(q("[data-bar]"), { scaleX: 0 }, { scaleX: 1, duration: tl.duration() }, 0).to({}, { duration: 0.5 });

    playWhileVisible(ref.current!, [flicker(q("[data-candle]"), 0.55, 1, [0.2, 0.8]), ...driftMotes(q("[data-mote]"))]);
  });

  // The page-by-page version (phones, or reduced motion).
  useScene(flowRef, ({ reduce }) => {
    if (reduce) return;
    gsap.utils.selector(flowRef)("[data-page]").forEach((el, i) =>
      gsap.fromTo(
        el,
        { rotateX: 55, y: 60, autoAlpha: 0, rotate: i % 2 ? 2 : -2, transformPerspective: 1000, transformOrigin: "50% 0%" },
        { rotateX: 0, y: 0, autoAlpha: 1, rotate: 0, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 95%", end: "top 55%", scrub: 1 } },
      ),
    );
  });

  // Leaves, in turning order: the cover, then one per stop but the last.
  const leaves = [
    { front: <Cover />, back: <MiniaturePage stop={stops[0]} folio={1} /> },
    ...stops.slice(0, -1).map((s, i) => ({
      front: <EntryPage stop={s} page={i + 1} />,
      back: <MiniaturePage stop={stops[i + 1]} folio={i + 2} />,
    })),
  ];

  return (
    <>
      <PageHeader
        label="Journey"
        art={{ ...art.ship, position: "50% 45%" }}
        title="The chronicle so far"
        intro="Work, education and milestones, kept like an old chronicle: one page for each stop, from the beginning to now. Scroll to turn the pages."
      />

      {/* The book. */}
      <section
        ref={ref}
        className="relative hidden h-[100svh] min-h-[620px] items-center justify-center overflow-hidden md:motion-safe:flex"
        aria-label="The chronicle, as a book"
      >
        <div
          data-candle
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 42% 48% at 50% 50%, rgba(180,154,101,0.22), transparent 70%)" }}
        />
        <Motes spots={[[18, 30], [26, 72], [34, 18], [66, 20], [74, 70], [82, 36], [50, 88], [12, 55], [88, 60]]} />

        <div className="relative [perspective:2200px]" style={{ "--ph": "min(640px, 74svh)" } as CSSProperties}>
          <div
            data-book
            className="relative"
            style={{ height: "var(--ph)", width: "calc(var(--ph) * 1.44)", perspective: "2200px" }}
          >
            {/* Leather boards behind the pages. */}
            <div aria-hidden className="absolute -inset-y-3 left-1/2 -right-3 rounded-r-md bg-[#2f1816] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]" />
            <div data-open aria-hidden className="absolute -inset-y-3 -left-3 right-1/2 rounded-l-md bg-[#2f1816] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]" />
            {/* Endpaper under the left stack, and the last entry under the right. */}
            <div
              data-open
              aria-hidden
              className="absolute inset-y-0 left-0 w-1/2"
              style={{ background: "repeating-radial-gradient(circle at 30% 40%, #353328 0 6px, #2a2820 6px 12px, #47402f 12px 15px)" }}
            />
            <div className="absolute inset-y-0 right-0 w-1/2" style={{ zIndex: 0 }}>
              <EntryPage stop={stops[stops.length - 1]} page={stops.length} />
            </div>
            {leaves.map((l, i) => (
              <Leaf key={i} front={l.front} back={l.back} z={leaves.length - i} />
            ))}
            {/* The gutter. */}
            <div
              data-open
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-1/2 z-50 w-16 -translate-x-1/2"
              style={{ background: "linear-gradient(to right, transparent, rgba(0,0,0,0.28) 45%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.28) 55%, transparent)" }}
            />
          </div>
        </div>

        <div className="absolute bottom-[3svh] left-1/2 w-80 -translate-x-1/2 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">✦ Scroll to turn the pages ✦</p>
          <div className="mt-3 h-px bg-gold/15">
            <div data-bar className="h-px origin-left bg-gold/70" />
          </div>
        </div>
      </section>

      {/* Page by page (phones, reduced motion). */}
      <section ref={flowRef} className="relative overflow-x-clip py-16 md:motion-safe:hidden" aria-label="The chronicle">
        <ol className="mx-auto grid max-w-5xl gap-10 px-5 md:px-10">
          {stops.map((s, i) => (
            <li key={s.short} data-page className="grid overflow-hidden rounded-sm shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)] sm:grid-cols-2">
              <div className="h-[420px] sm:h-auto sm:min-h-[460px]">
                <MiniaturePage stop={s} folio={i + 1} />
              </div>
              <div className="min-h-[420px] border-t border-burgundy/20 sm:border-l sm:border-t-0">
                <EntryPage stop={s} page={i + 1} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="container mx-auto px-5 pb-20 pt-8 text-center md:px-10">
        <p className="font-display text-2xl italic text-parchment md:text-3xl">To be continued.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/work" className="btn-line">
            See the work <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/contact" className="btn-gold">
            Write the next chapter with me
          </Link>
        </div>
      </section>
    </>
  );
}
