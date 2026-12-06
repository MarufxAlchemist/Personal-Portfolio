import { useLayoutEffect, useRef, useState } from "react";
import { Prologue } from "@/components/scenes/prologue";
import { Artist } from "@/components/scenes/artist";
import { Gallery } from "@/components/scenes/gallery";
import { Portrait } from "@/components/scenes/portrait";
import { Creation } from "@/components/scenes/creation";
import { ScrollTrigger, scrollToY } from "@/lib/scroll";
import { cn } from "@/lib/utils";

/**
 * Each entry says where a scene "is" on the page: either a pinned trigger
 * and how far through it, or an unpinned section's top.
 */
const scenes = [
  { numeral: "I", name: "The knight", pin: "prologue", at: 0 },
  { numeral: "II", name: "The voyage", pin: "prologue", at: 0.66 },
  { numeral: "III", name: "The artist", el: "scene-artist" },
  { numeral: "IV", name: "The works", pin: "gallery", el: "scene-works", at: 0.12 },
  { numeral: "V", name: "The toolkit", el: "scene-portrait" },
  { numeral: "VI", name: "Creation", pin: "creation", el: "scene-creation", at: 0.92 },
] as const;

function sceneY(s: (typeof scenes)[number], forMarker = false) {
  const st = "pin" in s ? ScrollTrigger.getById(s.pin) : undefined;
  // A pinned scene becomes "current" when its pin starts, except the voyage, which shares the prologue's pin.
  const at = "at" in s ? (forMarker && s.numeral !== "II" ? 0 : s.at) : 0;
  if (st) return st.start + (st.end - st.start) * at;
  const el = "el" in s ? document.getElementById(s.el) : null;
  return el ? el.getBoundingClientRect().top + window.scrollY : 0;
}

export default function Home() {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  // Track the current scene from scroll position; re-render only when it changes.
  useLayoutEffect(() => {
    let marks: number[] = [];
    const measure = () => {
      marks = scenes.map((s) => sceneY(s, true));
    };
    const tracker = ScrollTrigger.create({
      start: 0,
      end: "max",
      onRefresh: measure,
      onUpdate: (self) => {
        const y = self.scroll() + window.innerHeight * 0.35;
        let i = 0;
        marks.forEach((m, k) => {
          if (y >= m) i = k;
        });
        if (i !== activeRef.current) {
          activeRef.current = i;
          setActive(i);
        }
      },
    });
    measure();
    return () => tracker.kill();
  }, []);

  return (
    <>
      <nav
        className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 xl:flex"
        aria-label="Scenes on this page"
      >
        {scenes.map((s, i) => (
          <button
            key={s.numeral}
            type="button"
            onClick={() => scrollToY(sceneY(s))}
            className="group flex flex-row-reverse items-center gap-3 text-right"
            aria-current={i === active ? "step" : undefined}
          >
            <span className={cn("h-px transition-all duration-500", i === active ? "w-7 bg-gold" : "w-3 bg-ivory/25 group-hover:bg-ivory/60")} />
            <span
              className={cn(
                "font-display text-sm italic transition",
                i === active ? "text-ivory" : "text-ivory/40 group-hover:text-ivory/80",
              )}
            >
              <span
                className={cn(
                  "mr-2 text-[10px] not-italic uppercase tracking-[0.22em] transition",
                  i === active ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                )}
              >
                {s.name}
              </span>
              {s.numeral}
            </span>
          </button>
        ))}
      </nav>

      <Prologue />
      <Artist />
      <Gallery />
      <Portrait />
      <Creation />
    </>
  );
}
