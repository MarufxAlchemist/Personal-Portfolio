import { Link } from "wouter";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center px-5 pt-32 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-tight">This page doesn&apos;t exist</h1>
      <p className="mt-4 max-w-md text-muted-foreground">The link may be broken, or the page may have moved.</p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition hover:bg-gold"
      >
        Back to home
      </Link>
    </section>
  );
}
