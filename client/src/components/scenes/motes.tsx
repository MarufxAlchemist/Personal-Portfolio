/** Positions for floating dust specks; animated by driftMotes() in each scene. */
export function Motes({ spots, className = "" }: { spots: [number, number][]; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {spots.map(([x, y], i) => (
        <span
          key={i}
          data-mote
          className="absolute h-1 w-1 rounded-full bg-parchment opacity-0 blur-[0.5px]"
          style={{ left: `${x}%`, top: `${y}%`, boxShadow: "0 0 6px 1px rgba(216,205,182,0.55)" }}
        />
      ))}
    </div>
  );
}
