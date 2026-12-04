import { Award } from "lucide-react";
import { achievements, skills } from "@/content/portfolio";
import { PageHeader } from "@/components/layout";
import { Reveal } from "@/components/reveal";

export default function ToolkitPage() {
  return (
    <>
      <PageHeader
        label="Toolkit"
        title="Tools of the trade"
        intro="What I reach for when building AI systems, data pipelines and the web apps around them, plus the certificates and hackathons along the way."
      />

      <section className="container mx-auto grid gap-14 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[1.3fr_1fr]">
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {skills.map((group, i) => (
            <Reveal key={group.group} delay={i * 0.06}>
              <h2 className="mb-4 border-b border-white/10 pb-2 font-display text-xl font-medium text-foreground">
                {group.group}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((s) => (
                  <li key={s} className="chip">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="panel p-6 md:p-8">
            <h2 className="mb-6 flex items-center gap-2 font-display text-xl font-medium text-foreground">
              <Award className="h-5 w-5 text-gold" aria-hidden /> Achievements
            </h2>
            <ul className="space-y-5">
              {achievements.map((a) => (
                <li key={a.title} className="border-l border-white/15 pl-4">
                  <p className="text-foreground">{a.title}</p>
                  <p className="text-sm text-muted-foreground">{a.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
