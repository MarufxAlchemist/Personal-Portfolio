import { Link, useRoute } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "@/content/portfolio";
import { PageHeader } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { DEMOS } from "@/components/demos";
import NotFound from "./not-found";

export default function ProjectPage() {
  const [, params] = useRoute("/work/:id");
  const index = projects.findIndex((p) => p.id === params?.id);
  if (index < 0) return <NotFound />;

  const p = projects[index];
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const Demo = DEMOS[p.demo].component;

  return (
    <>
      <PageHeader label={`${p.index} · ${p.category}`} title={p.title} intro={p.tagline} />

      <section className="container mx-auto px-5 py-14 md:px-10 md:py-20">
        <Link href="/work" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All projects
        </Link>

        <Reveal>
          <figure className="panel mx-auto max-w-4xl overflow-hidden shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <figcaption className="ml-3 truncate font-mono text-[11px] text-muted-foreground">{DEMOS[p.demo].caption}</figcaption>
            </div>
            <Demo />
          </figure>
        </Reveal>

        <div className="mx-auto mt-16 grid max-w-5xl gap-12 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <h2 className="font-display text-3xl font-medium text-foreground">What I built</h2>
            <ul className="mt-6 space-y-4 text-muted-foreground">
              {p.points.map((pt) => (
                <li key={pt} className="flex gap-3 leading-relaxed">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-gold/80" />
                  {pt}
                </li>
              ))}
            </ul>
            <dl className="mt-10 grid grid-cols-3 gap-4">
              {p.metrics.map((m) => (
                <div key={m.label} className="border-l border-white/15 pl-3">
                  <dt className="sr-only">{m.label}</dt>
                  <dd className="font-display text-3xl text-foreground">{m.value}</dd>
                  <dd className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{m.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="panel p-6">
              <h2 className="eyebrow">Stack</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <li key={s} className="chip">
                    {s}
                  </li>
                ))}
              </ul>
              <h2 className="eyebrow mt-8">Links</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {p.links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-foreground transition hover:border-gold/70 hover:text-gold"
                  >
                    {l.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ))}
              </div>
              <p className="mt-6 font-mono text-[11px] text-muted-foreground">Shipped {p.date}</p>
            </div>
          </Reveal>
        </div>

        <nav className="mx-auto mt-20 grid max-w-5xl gap-4 border-t border-white/10 pt-8 sm:grid-cols-2" aria-label="More projects">
          <Link href={`/work/${prev.id}`} className="group">
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              <ArrowLeft className="h-4 w-4" /> Previous
            </span>
            <span className="mt-1 block font-display text-xl text-foreground group-hover:text-gold">{prev.title}</span>
          </Link>
          <Link href={`/work/${next.id}`} className="group sm:text-right">
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:justify-end">
              Next <ArrowRight className="h-4 w-4" />
            </span>
            <span className="mt-1 block font-display text-xl text-foreground group-hover:text-gold">{next.title}</span>
          </Link>
        </nav>
      </section>
    </>
  );
}
