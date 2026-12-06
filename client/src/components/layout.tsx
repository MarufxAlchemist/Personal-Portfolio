import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { profile } from "@/content/portfolio";
import { ScrollTrigger, scrollToY, startSmoothScroll, stopSmoothScroll } from "@/lib/scroll";
import { SiteNav } from "./site-nav";
import { Monogram } from "./logo";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  useEffect(() => {
    startSmoothScroll();
    // Recalculate trigger positions once fonts and images have settled.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.removeEventListener("load", refresh);
      stopSmoothScroll();
    };
  }, []);

  // Start each page at the top, like a normal page load.
  useLayoutEffect(() => {
    scrollToY(0, true);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [location]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ivory focus:px-4 focus:py-2 focus:text-obsidian"
      >
        Skip to content
      </a>
      <div className="atmosphere-canvas" aria-hidden />
      <div className="atmosphere-vignette" aria-hidden />
      <div className="atmosphere-grain" aria-hidden />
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

export interface ArtPlate {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  position?: string;
}

/** Page header: a small label, a large title, a short intro and an optional framed artwork. */
export function PageHeader({
  label,
  title,
  intro,
  art,
}: {
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  art?: ArtPlate;
}) {
  return (
    <header className="relative overflow-hidden border-b border-gold/15 pb-14 pt-36 md:pb-20 md:pt-44">
      <div className="container mx-auto grid items-end gap-10 px-5 md:grid-cols-[1fr_auto] md:px-10">
        <div>
          <motion.p
            className="kicker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {label}
          </motion.p>
          <motion.h1
            className="mt-5 font-display text-5xl font-medium leading-[1] tracking-tight text-ivory md:text-7xl"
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
        {art && (
          <motion.figure
            className="hidden w-44 md:block lg:w-52"
            initial={{ opacity: 0, y: 30, rotate: -1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="gilt">
              <img
                src={art.src}
                alt={art.alt}
                width={art.width}
                height={art.height}
                className="aspect-[3/4] w-full object-cover"
                style={{ objectPosition: art.position ?? "50% 50%" }}
              />
            </div>
            <figcaption className="placard mt-3">{art.caption}</figcaption>
          </motion.figure>
        )}
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="relative bg-obsidian">
      <div className="flex items-center justify-center gap-5 pt-14" aria-hidden>
        <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/50 md:w-40" />
        <Monogram className="h-[18px] text-gold/80" />
        <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/50 md:w-40" />
      </div>
      <div className="container mx-auto grid gap-8 px-5 py-10 text-center md:grid-cols-[1fr_auto_1fr] md:items-center md:px-10 md:text-left">
        <Link href="/" className="font-display text-2xl text-ivory">
          Maruf Nadaf
        </Link>
        <div className="flex flex-wrap justify-center gap-x-7 gap-y-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="transition hover:text-gold">
            GitHub
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="transition hover:text-gold">
            LinkedIn
          </a>
          <a href={`mailto:${profile.email}`} className="transition hover:text-gold">
            Email
          </a>
          <a href={profile.links.resume} target="_blank" rel="noreferrer" className="transition hover:text-gold">
            Résumé
          </a>
        </div>
        <p className="font-display text-lg italic text-muted-foreground md:text-right">{profile.location}</p>
      </div>
      <p className="mx-auto max-w-3xl border-t border-gold/10 px-5 pb-10 pt-6 text-center text-[11px] leading-relaxed text-muted-foreground/70">
        © {new Date().getFullYear()} {profile.name}. Artwork shown as reference: Leonardo da Vinci, <i>Mona Lisa</i>;
        Michelangelo, <i>The Creation of Adam</i>; Arnold Böcklin, <i>Self-Portrait with Death Playing the Fiddle</i>; and
        other works by their respective artists.
      </p>
    </footer>
  );
}
