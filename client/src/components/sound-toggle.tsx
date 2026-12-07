import { setSound, useSoundEnabled } from "@/lib/sound";
import { cn } from "@/lib/utils";

const BARS = [0.55, 1, 0.7, 0.85];

/** Sound on/off: four thin bars that move while sound is on. */
export function SoundToggle({ className }: { className?: string }) {
  const on = useSoundEnabled();
  return (
    <button
      type="button"
      onClick={() => setSound(!on)}
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      title={on ? "Sound on" : "Sound off"}
      className={cn(
        "group inline-flex h-9 items-center gap-2.5 px-2 text-[11px] uppercase tracking-[0.2em] transition-colors",
        on ? "text-ivory" : "text-ivory/50 hover:text-ivory",
        className,
      )}
    >
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
        {BARS.map((h, i) => (
          <span
            key={i}
            className={cn(
              "w-[2px] origin-bottom rounded-full bg-current transition-transform duration-300 motion-reduce:animate-none",
              on ? "animate-[sound-bar_1.1s_ease-in-out_infinite]" : "",
            )}
            style={{ height: "100%", transform: on ? undefined : "scaleY(0.18)", animationDelay: `${i * -0.27}s`, ["--h" as string]: h }}
          />
        ))}
      </span>
      <span className="hidden md:inline">Sound</span>
    </button>
  );
}
