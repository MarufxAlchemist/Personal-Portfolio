import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X, FileText } from "lucide-react";
import { profile } from "@/content/portfolio";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { label: "About", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Journey", href: "/journey" },
  { label: "Toolkit", href: "/toolkit" },
  { label: "Contact", href: "/contact" },
];

function isActive(location: string, href: string) {
  return href === "/" ? location === "/" : location.startsWith(href);
}

export function SiteNav() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <motion.div
        className="fixed left-0 right-0 top-0 z-50 h-px origin-left bg-gold/70"
        style={{ scaleX: progress }}
        aria-hidden
      />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-500",
          scrolled ? "border-b border-white/10 bg-background/80 py-3 backdrop-blur-md" : "py-5",
        )}
      >
        <div className="container mx-auto flex items-center justify-between px-5 md:px-10">
          <Link href="/" className="flex items-center gap-3" aria-label={`${profile.name}, home`}>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 font-display text-sm text-foreground">
              MN
            </span>
            <span className="hidden font-display text-base text-foreground sm:block">Maruf Nadaf</span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {NAV_ITEMS.map((item) => {
              const active = isActive(location, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative py-1 text-sm transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "absolute -bottom-1 left-0 h-px bg-gold transition-all duration-300",
                      active ? "w-full" : "w-0",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={profile.links.resume}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-foreground transition hover:border-gold/70 hover:text-gold sm:inline-flex"
            >
              <FileText className="h-3.5 w-3.5" />
              Résumé
            </a>
            <button
              className="grid h-10 w-10 place-items-center text-foreground lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-background/95 backdrop-blur-lg lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {NAV_ITEMS.map((item, i) => (
              <motion.div key={item.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
                <Link
                  href={item.href}
                  className={cn(
                    "font-display text-3xl",
                    isActive(location, item.href) ? "text-gold" : "text-foreground hover:text-gold",
                  )}
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className="mt-4 rounded-full bg-foreground px-6 py-2.5 font-medium text-background">
              Résumé
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
