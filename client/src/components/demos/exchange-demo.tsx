import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookOpen, ArrowLeftRight } from "lucide-react";

const books = [
  { title: "Dune", author: "Frank Herbert", owner: "Aarav", hue: 32 },
  { title: "Sapiens", author: "Yuval Noah Harari", owner: "Isha", hue: 200 },
  { title: "The Hobbit", author: "J. R. R. Tolkien", owner: "You", hue: 120 },
];

const script = [
  { from: "them", text: "Hi! Is The Hobbit still up for exchange?" },
  { from: "me", text: "Yes. Would you swap it for Dune?" },
  { from: "them", text: "Deal. Pickup near FC Road on Saturday?" },
  { from: "me", text: "Works for me. Marking the swap as agreed." },
];

/** A mock of Loreshire's listing and real-time chat. Sample data, not real users. */
export function ExchangeDemo() {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? script.length : 1);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setShown((n) => (n >= script.length + 2 ? 1 : n + 1)), 1700);
    return () => window.clearInterval(id);
  }, [reduced]);

  const agreed = shown >= script.length;

  return (
    <div className="grid h-full gap-4 p-5 text-sm md:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Listings near you · sample data</p>
        {books.map((b) => (
          <div key={b.title} className="flex items-center gap-3 rounded-md border border-white/5 bg-black/40 p-2.5">
            <div
              className="grid h-12 w-9 shrink-0 place-items-center rounded-sm"
              style={{ background: `linear-gradient(160deg, hsl(${b.hue} 45% 38%), hsl(${b.hue} 50% 18%))` }}
            >
              <BookOpen className="h-4 w-4 text-white/70" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-foreground">{b.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {b.author} · {b.owner}
              </p>
            </div>
            {(b.title === "Dune" || b.title === "The Hobbit") && agreed && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                <ArrowLeftRight className="h-3 w-3" /> swap
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col rounded-md border border-white/5 bg-black/40 p-3">
        <p className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          <span>Chat · Aarav</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> online
          </span>
        </p>
        <div className="flex flex-1 flex-col gap-2">
          <AnimatePresence>
            {script.slice(0, Math.min(shown, script.length)).map((m, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={
                  m.from === "me"
                    ? "max-w-[85%] self-end rounded-2xl rounded-br-sm bg-gold/90 px-3 py-1.5 text-black"
                    : "max-w-[85%] self-start rounded-2xl rounded-bl-sm bg-white/10 px-3 py-1.5 text-foreground"
                }
              >
                {m.text}
              </motion.p>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
