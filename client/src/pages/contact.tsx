import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/content/portfolio";

const subjects = [
  { label: "Internship opportunity", subject: "Internship opportunity" },
  { label: "Graduate role", subject: "Graduate role opportunity" },
  { label: "Research collaboration", subject: "Research collaboration" },
  { label: "Just saying hello", subject: "Hello from your portfolio" },
];

const ease = [0.16, 1, 0.3, 1] as const;

export default function ContactPage() {
  return (
    <section className="container mx-auto flex min-h-[85vh] flex-col justify-center px-5 pb-16 pt-36 md:px-10">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
        <p className="kicker">Contact</p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.8rem)] font-medium leading-[1] tracking-tight">
          Let&apos;s work on something together
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
          {profile.status}, or a good conversation about models and uncertainty. The quickest way to reach me is email.
        </p>

        <a
          href={`mailto:${profile.email}`}
          className="mt-10 inline-block border-b border-white/25 pb-1 font-display text-2xl text-foreground transition hover:border-gold hover:text-gold md:text-4xl"
        >
          {profile.email}
        </a>

        <div className="mt-8 flex flex-wrap gap-2">
          {subjects.map((s) => (
            <a
              key={s.label}
              href={`mailto:${profile.email}?subject=${encodeURIComponent(s.subject)}`}
              className="chip transition-colors hover:border-white/30 hover:text-foreground"
            >
              {s.label}
            </a>
          ))}
        </div>
      </motion.div>

      <div className="mt-16 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-3">
        {[
          { href: profile.links.github, label: "GitHub", note: "Code and experiments" },
          { href: profile.links.linkedin, label: "LinkedIn", note: "Experience and updates" },
          { href: profile.links.resume, label: "Résumé", note: "One-page PDF" },
        ].map((l) => (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between bg-background p-6 transition hover:bg-white/[0.03]"
          >
            <span>
              <span className="block font-display text-xl text-foreground">{l.label}</span>
              <span className="text-sm text-muted-foreground">{l.note}</span>
            </span>
            <ArrowUpRight className="h-5 w-5 text-muted-foreground transition group-hover:text-gold" />
          </a>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">{profile.location}</p>
    </section>
  );
}
