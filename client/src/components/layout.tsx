import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { profile } from "@/content/portfolio";
import { GoldenBackdrop } from "./golden-backdrop";
import { NightSky } from "./night-sky";
import { SiteNav } from "./site-nav";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  // Start each page at the top, like a normal page load.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <GoldenBackdrop />
      <NightSky />
      <SiteNav />
      <motion.main
        id="main"
        key={location}
        className="flex-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {children}
      </motion.main>
      <SiteFooter />
    </div>
  );
}

/** Page header: a small label, a large title and a short intro. */
export function PageHeader({ label, title, intro }: { label: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <header className="border-b border-white/10 pb-14 pt-36 md:pb-20 md:pt-44">
      <div className="container mx-auto px-5 md:px-10">
        <motion.p
          className="kicker"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {label}
        </motion.p>
        <motion.h1
          className="mt-4 font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-6xl"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          {title}
        </motion.h1>
        {intro && (
          <motion.p
            className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25 }}
          >
            {intro}
          </motion.p>
        )}
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-white/10">
      <div className="container mx-auto flex flex-col gap-4 px-5 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-10">
        <Link href="/" className="font-display text-base text-foreground">
          Maruf Nadaf
        </Link>
        <div className="flex flex-wrap gap-6">
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="hover:text-gold">
            GitHub
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-gold">
            LinkedIn
          </a>
          <a href={`mailto:${profile.email}`} className="hover:text-gold">
            Email
          </a>
          <a href={profile.links.resume} target="_blank" rel="noreferrer" className="hover:text-gold">
            Résumé
          </a>
        </div>
        <p className="font-display italic text-muted-foreground">Every path, simulated.</p>
      </div>
      <p className="pb-6 text-center font-mono text-[10px] text-muted-foreground/70">
        © {new Date().getFullYear()} {profile.name} · Background: oil painting by Farukh Nadaf, 2019
      </p>
    </footer>
  );
}
