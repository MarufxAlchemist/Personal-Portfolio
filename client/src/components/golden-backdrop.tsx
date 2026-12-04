/**
 * The oil painting behind every page, desaturated and dimmed so it reads as
 * texture rather than decoration.
 */
export function GoldenBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background" aria-hidden>
      <div
        className="absolute inset-0 bg-cover bg-center opacity-60"
        style={{
          backgroundImage: 'url("/painting.jpeg")',
          filter: "grayscale(0.85) sepia(0.2) brightness(0.36) contrast(1.05)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/60 to-background/90" />
    </div>
  );
}
