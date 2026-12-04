import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { projects } from "@/content/portfolio";
import { PageHeader } from "@/components/layout";
import { Reveal } from "@/components/reveal";

export default function WorkPage() {
  return (
    <>
      <PageHeader
        label="Work"
        title="Projects so far"
        intro="Real-time astronomy, systemic risk and full-stack web. Every project opens a working demo: the risk engine runs its real simulation in your browser, and the others replay how the product behaves with sample data."
      />

      <section className="container mx-auto px-5 py-16 md:px-10 md:py-24">
        <ol className="border-t border-white/10">
          {projects.map((p, i) => (
            <li key={p.id} className="border-b border-white/10">
              <Reveal delay={i * 0.06}>
                <Link
                  href={`/work/${p.id}`}
                  className="group grid gap-4 py-10 transition md:grid-cols-[10rem_1fr_auto] md:items-start md:gap-10"
                >
                  <span className="font-mono text-sm text-muted-foreground">{p.date}</span>
                  <span>
                    <span className="eyebrow block">
                      {p.index} · {p.category}
                    </span>
                    <span className="mt-2 block font-display text-3xl font-medium text-foreground transition group-hover:text-gold md:text-4xl">
                      {p.title}
                    </span>
                    <span className="mt-2 block max-w-2xl text-lg text-muted-foreground">{p.tagline}</span>
                    <span className="mt-5 flex flex-wrap gap-2">
                      {p.stack.slice(0, 6).map((s) => (
                        <span key={s} className="chip">
                          {s}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-2 self-center text-sm text-muted-foreground transition group-hover:text-gold">
                    View project
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
