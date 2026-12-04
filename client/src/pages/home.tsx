import { useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { profile, projects } from "@/content/portfolio";
import { RingHero } from "@/components/ring-hero";
import { HorizonScene } from "@/components/horizon-scene";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

const milestones = [
  { when: "Now", what: "Research Software Engineer, Nanjing University" },
  { when: "2026", what: "UIDAI Data Hackathon, national-level participant" },
  { when: "2024", what: "Smart India Hackathon, first runner-up (internal)" },
  { when: "2023", what: "B.Tech Computer Science, PVPIT" },
  { when: "2021", what: "Higher Secondary, Modern College" },
];

function Button({ href, children, primary }: { href: string; children: ReactNode; primary?: boolean }) {
  const cls = cn(
    "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition",
    primary
      ? "bg-foreground text-background hover:bg-gold"
      : "border border-white/15 text-foreground hover:border-gold/70 hover:text-gold",
  );
  if (href.startsWith("mailto:") || href.startsWith("http") || href.endsWith(".pdf")) {
    return (
      <a href={href} className={cls} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

const heading = "font-display text-4xl font-medium leading-[1.08] tracking-tight text-foreground md:text-[3.4rem]";

const chapters: { numeral: string; name: string; body: ReactNode }[] = [
  {
    numeral: "I",
    name: "About",
    body: (
      <>
        <p className="kicker">Software · AI · Quantitative models</p>
        <h1 className="mt-4 font-display text-[clamp(3rem,7vw,5.6rem)] font-medium leading-[0.98] tracking-tight text-foreground">
          Maruf Nadaf
        </h1>
        <p className="mt-6 max-w-lg text-[1.05rem] leading-relaxed text-muted-foreground">{profile.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/work" primary>
            See my work <ArrowRight className="h-4 w-4" />
          </Button>
          <Button href={profile.links.resume}>Résumé</Button>
        </div>
      </>
    ),
  },
  {
    numeral: "II",
    name: "Work",
    body: (
      <>
        <p className="kicker">What I build</p>
        <h2 className={cn(heading, "mt-4")}>Systems that work on live data</h2>
        <ul className="mt-7 max-w-lg divide-y divide-white/10 border-y border-white/10">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/work/${p.id}`} className="group flex items-baseline gap-4 py-3.5">
                <span className="font-mono text-xs text-muted-foreground">{p.index}</span>
                <span className="flex-1">
                  <span className="block font-display text-xl text-foreground transition group-hover:text-gold">{p.title}</span>
                  <span className="block text-sm text-muted-foreground">{p.tagline}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:text-gold" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-7">
          <Button href="/work">All projects</Button>
        </div>
      </>
    ),
  },
  {
    numeral: "III",
    name: "Journey",
    body: (
      <>
        <p className="kicker">The timeline so far</p>
        <h2 className={cn(heading, "mt-4")}>Education, work and milestones</h2>
        <dl className="mt-7 grid max-w-lg grid-cols-[4.5rem_1fr] gap-x-4 gap-y-3">
          {milestones.map((m) => (
            <div key={m.what} className="contents">
              <dt className="font-mono text-xs uppercase tracking-wider text-gold">{m.when}</dt>
              <dd className="text-foreground/85">{m.what}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8">
          <Button href="/journey">Open the journey</Button>
        </div>
      </>
    ),
  },
  {
    numeral: "IV",
    name: "Contact",
    body: (
      <>
        <p className="kicker">{profile.status}</p>
        <h2 className={cn(heading, "mt-4")}>Let&apos;s talk</h2>
        <p className="mt-6 max-w-lg leading-relaxed text-muted-foreground">
          The chart beside you is a small version of my systemic risk engine: 1,500 simulated price paths, each switching
          between bull, sideways and crisis regimes. If you work on problems like this, I&apos;d like to hear from you.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={`mailto:${profile.email}`} primary>
            Email me
          </Button>
          <Button href="/work/systemic-risk">See the risk engine</Button>
        </div>
      </>
    ),
  },
];

export default function Home() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const [chapter, setChapter] = useState(0);
  const [started, setStarted] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setChapter(Math.min(chapters.length - 1, Math.max(0, Math.floor(v * chapters.length * 0.999))));
    setStarted(v > 0.02);
  });

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + span * ((i + 0.5) / chapters.length), behavior: "smooth" });
  };

  return (
    <>
      {/* Scroll-driven chapters with the ring and chart pinned beside them. */}
      <div ref={trackRef} className="relative" style={{ height: `${chapters.length * 100 + 40}vh` }}>
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <nav className="absolute left-8 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-4 md:flex" aria-label="Chapters">
            {chapters.map((c, i) => (
              <button
                key={c.numeral}
                onClick={() => goTo(i)}
                className="group flex items-center gap-3 text-xs"
                aria-current={i === chapter ? "step" : undefined}
                aria-label={`Chapter ${c.numeral}: ${c.name}`}
              >
                <span className={cn("h-px transition-all", i === chapter ? "w-6 bg-gold" : "w-3 bg-white/25 group-hover:bg-white/50")} />
                <span className={cn("font-mono transition", i === chapter ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                  {c.numeral}
                  <span className={cn("ml-2 transition", i === chapter ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                    {c.name}
                  </span>
                </span>
              </button>
            ))}
          </nav>

          <div className="container mx-auto grid items-center gap-6 px-5 pt-16 md:px-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
            <div className="order-2 min-h-[22rem] lg:order-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={chapter}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.5, ease }}
                >
                  {chapters[chapter].body}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="order-1 mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:order-2 lg:max-w-[480px]">
              <RingHero progress={scrollYProgress} />
            </div>
          </div>

          <AnimatePresence>
            {!started && (
              <motion.p
                className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Scroll
                <ArrowDown className="h-4 w-4 animate-bounce" />
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* A wordless interlude between the chapters and the links. */}
      <section className="relative h-[56vh] min-h-[340px] w-full" aria-hidden>
        <HorizonScene />
      </section>

      <WhereNext />
    </>
  );
}

const destinations = [
  { href: "/work", title: "Work", text: "Three projects, each with a live demo: astronomy alerts, systemic risk and a P2P platform." },
  { href: "/journey", title: "Journey", text: "Work, education and milestones, newest first." },
  { href: "/toolkit", title: "Toolkit", text: "Languages, frameworks, cloud tools, achievements and certifications." },
  { href: "/contact", title: "Contact", text: "Internships, graduate roles or research collaboration." },
];

function WhereNext() {
  return (
    <section className="container mx-auto px-5 pb-16 pt-24 md:px-16 md:pb-20 md:pt-32" aria-labelledby="where-next">
      <Reveal>
        <h2 id="where-next" className="mb-10 font-display text-4xl font-medium tracking-tight md:text-5xl">
          Where to next
        </h2>
      </Reveal>
      <div className="grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-2">
        {destinations.map((d, i) => (
          <Reveal key={d.href} delay={i * 0.05} className="bg-background">
            <Link href={d.href} className="group flex h-full flex-col justify-between gap-8 p-7 transition hover:bg-white/[0.03] md:p-9">
              <div>
                <h3 className="font-display text-2xl font-medium text-foreground md:text-3xl">{d.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{d.text}</p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-gold" />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
