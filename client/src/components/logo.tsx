import { cn } from "@/lib/utils";

/**
 * The monogram: M and N drawn as one line, the right leg of the M doubling
 * as the left leg of the N. Thin strokes in the current text colour.
 */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={cn("h-5 w-auto", className)}
      aria-hidden
    >
      <path d="M1 19V1l8 11 8-11v18M17 1l12 18V1" />
    </svg>
  );
}
