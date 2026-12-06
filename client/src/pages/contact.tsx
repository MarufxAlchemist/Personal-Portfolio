import { useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { profile } from "@/content/portfolio";
import { ADAM, GOD } from "@/components/scenes/creation";
import { gsap, playWhileVisible, sway, useScene } from "@/lib/scroll";

/*
 * Contact: the two hands from The Creation of Adam reach toward each other
 * as the page opens and then hover, fingers almost touching. Below them,
 * the contact details as plain text.
 */

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const rows = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}`, copy: true },
  { label: "GitHub", value: bare(profile.links.github), href: profile.links.github, external: true },
  { label: "LinkedIn", value: bare(profile.links.linkedin), href: profile.links.linkedin, external: true },
  { label: "Résumé", value: "One-page PDF", href: profile.links.resume, external: true },
];

// The painting is cropped at God's right edge: let that side fade into the dark.
const GOD_MASK: CSSProperties = {
  maskImage: "linear-gradient(to left, transparent 0%, black 30%), linear-gradient(to top, transparent 0%, black 16%)",
  WebkitMaskImage: "linear-gradient(to left, transparent 0%, black 30%), linear-gradient(to top, transparent 0%, black 16%)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};

const figures = [
  { key: "adam", box: ADAM, src: "/art/creation-adam.png", w: 589, h: 444, alt: "Adam, reclining, reaches out his hand", style: {} },
  { key: "god", box: GOD, src: "/art/creation-god.png", w: 602, h: 601, alt: "God, carried by angels, reaches back", style: GOD_MASK },
] as const;

export default function ContactPage() {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useScene(ref, ({ reduce }) => {
    if (reduce) return;
    const q = gsap.utils.selector(ref);
    gsap
      .timeline({ delay: 0.2 })
      .fromTo(q("[data-f=adam]"), { xPercent: -45, rotate: -6, autoAlpha: 0 }, { xPercent: 0, rotate: 0, autoAlpha: 1, duration: 1.8, ease: "power3.out" }, 0)
      .fromTo(q("[data-f=god]"), { xPercent: 45, rotate: 8, autoAlpha: 0 }, { xPercent: 0, rotate: 0, autoAlpha: 1, duration: 1.8, ease: "power3.out" }, 0.1);
    // Then they hover, each turning slightly about its own fingertip.
    playWhileVisible(ref.current!, [
      sway(q("[data-amb=adam]"), { rotate: 1.6, y: 3 }, 4.6, 2),
      sway(q("[data-amb=god]"), { rotate: -1.4, y: -4 }, 5.4, 2.6),
    ]);
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard unavailable: the address is on screen to select by hand. */
    }
  };

  return (
    <section ref={ref} className="mx-auto max-w-4xl px-5 pb-24 pt-28 text-center md:px-10 md:pb-32 md:pt-32" aria-labelledby="contact-title">
      {/* The hands, in the painting's own frame so the fingertips line up. */}
      <div className="relative mx-auto w-full max-w-[680px] overflow-hidden" style={{ aspectRatio: "1200 / 700" }}>
        {figures.map((f) => (
          <div
            key={f.key}
            data-f={f.key}
            className="absolute will-change-transform"
            style={{ left: `${f.box.left}%`, top: `${f.box.top}%`, width: `${f.box.width}%`, height: `${f.box.height}%`, transformOrigin: f.box.origin }}
          >
            <img
              data-amb={f.key}
              src={f.src}
              alt={f.alt}
              width={f.w}
              height={f.h}
              className="h-full w-full"
              style={{ transformOrigin: f.box.origin, ...f.style }}
            />
          </div>
        ))}
      </div>

      <p className="kicker mt-8 justify-center">Contact</p>
      <h1
        id="contact-title"
        className="mt-4 whitespace-nowrap font-display text-[clamp(1.45rem,6.2vw,3.5rem)] font-medium leading-[1.1] text-ivory"
      >
        Let&apos;s work on something together
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ivory/70 md:text-lg">
        {profile.status}. The quickest way to reach me is email.
      </p>

      <dl className="mx-auto mt-12 max-w-xl border-t border-ivory/10 text-left">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[88px_1fr] items-center gap-4 border-b border-ivory/10 py-4 sm:grid-cols-[120px_1fr] sm:gap-6">
            <dt className="text-[11px] font-medium uppercase tracking-[0.22em] text-ivory/50">{r.label}</dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
              <a
                href={r.href}
                {...(r.external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group inline-flex min-w-0 items-center gap-2 font-display text-lg font-semibold text-ivory underline-offset-4 hover:underline sm:text-xl"
              >
                <span className="break-all">{r.value}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ivory/50 group-hover:text-ivory" />
                {r.external && <span className="sr-only">(opens in a new tab)</span>}
              </a>
              {r.copy && (
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory/50 hover:text-ivory"
                  aria-live="polite"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              )}
            </dd>
          </div>
        ))}
        <div className="grid grid-cols-[88px_1fr] items-center gap-4 border-b border-ivory/10 py-4 sm:grid-cols-[120px_1fr] sm:gap-6">
          <dt className="text-[11px] font-medium uppercase tracking-[0.22em] text-ivory/50">Location</dt>
          <dd className="font-display text-lg font-semibold text-ivory sm:text-xl">{profile.location}</dd>
        </div>
      </dl>
    </section>
  );
}
