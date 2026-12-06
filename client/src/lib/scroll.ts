import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One Lenis instance for the whole site, driven by GSAP's ticker so that
 * Lenis and ScrollTrigger read the same scroll position on the same frame.
 * Touch devices keep native scrolling (Lenis' default), and reduced-motion
 * visitors get plain native scrolling.
 */
export function startSmoothScroll() {
  // The scenes are scroll-driven; always start a page at its opening frame.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  ScrollTrigger.config({ ignoreMobileResize: true });
  keepTriggersFresh();
  if (lenis || prefersReducedMotion()) return;
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

let freshness = false;
let pending: gsap.core.Tween | null = null;

/** Re-measure every trigger and pin, batched so a burst of loads costs one refresh. */
export function refreshSoon() {
  pending?.kill();
  pending = gsap.delayedCall(0.15, () => ScrollTrigger.refresh());
}

/**
 * Pins and triggers are measured when a scene mounts, but the web fonts and
 * the paintings arrive later and change the height of the sections above
 * them. Without a re-measure, later pins start at stale positions: a scene
 * locks in place while showing an empty part of the page and the chapter
 * index points at the wrong chapter. Re-measure whenever fonts or images land.
 */
function keepTriggersFresh() {
  if (freshness || typeof window === "undefined") return;
  freshness = true;
  document.fonts?.ready.then(refreshSoon);
  document.fonts?.addEventListener?.("loadingdone", refreshSoon);
  window.addEventListener("load", refreshSoon);
  document.addEventListener(
    "load",
    (e) => {
      if (e.target instanceof HTMLImageElement) refreshSoon();
    },
    true,
  );
}

export function stopSmoothScroll() {
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
  tick = null;
}

export function scrollToY(y: number, immediate = false) {
  if (lenis) {
    lenis.scrollTo(y, { immediate, duration: 1.6, force: true });
  } else {
    window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
  }
}

/** Pause page scrolling (e.g. while the mobile menu is open). */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.body.style.overflow = locked ? "hidden" : "";
}

export type SceneConditions = { desktop: boolean; mobile: boolean; reduce: boolean };

/**
 * Builds a scene's GSAP timelines inside a context scoped to `ref`, with
 * gsap.matchMedia so the desktop, mobile and reduced-motion variants are
 * rebuilt when the viewport crosses a breakpoint, and everything (tweens,
 * ScrollTriggers, pins, inline styles) is reverted on unmount.
 */
export function useScene(ref: RefObject<HTMLElement>, build: (c: SceneConditions) => void) {
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 768px)",
          mobile: "(max-width: 767px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (c) => build(c.conditions as SceneConditions),
      );
    }, ref);
    return () => ctx.revert();
    // Scenes are static; build once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export { gsap, ScrollTrigger };

/**
 * Ambient "life" for a scene: endless, gentle loops (breathing light, rocking
 * ship, drifting mist) that run only while the scene is on screen, so
 * off-screen scenes cost nothing. Skipped entirely for reduced motion.
 */
export function playWhileVisible(scene: Element, tweens: (gsap.core.Animation | null | undefined)[]) {
  const list = tweens.filter(Boolean) as gsap.core.Animation[];
  list.forEach((t) => t.pause());
  const parent = scene.parentElement;
  const trigger = parent?.classList.contains("pin-spacer") ? parent : scene;
  ScrollTrigger.create({
    trigger,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => list.forEach((t) => (self.isActive ? t.play() : t.pause())),
  });
}

/** An endless back-and-forth sine loop. */
export const sway = (target: gsap.TweenTarget, vars: gsap.TweenVars, duration = 5, delay = 0) =>
  gsap.to(target, { ...vars, duration, delay, ease: "sine.inOut", repeat: -1, yoyo: true });

/** Specks of dust that rise slowly and drift through a beam of light. */
export function driftMotes(targets: Element[]) {
  return targets.map((el, i) => {
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });
    const tl = gsap.timeline({ repeat: -1, delay: i * 0.45, repeatRefresh: true });
    tl.fromTo(
      el,
      { x: () => gsap.utils.random(-40, 40), y: () => gsap.utils.random(20, 120), opacity: 0, scale: () => gsap.utils.random(0.5, 1.2) },
      { x: () => `+=${gsap.utils.random(-60, 60)}`, y: () => gsap.utils.random(-220, -120), duration: () => gsap.utils.random(6, 11), ease: "none" },
    ).to(el, { opacity: () => gsap.utils.random(0.35, 0.85), duration: 1.6, ease: "sine.out", yoyo: true, repeat: 1, repeatDelay: 3.5 }, 0);
    return tl;
  });
}

/** Irregular flicker, like candlelight or distant lightning. */
export function flicker(target: gsap.TweenTarget, low: number, high: number, speed = [0.25, 0.9]) {
  return gsap.to(target, {
    opacity: () => gsap.utils.random(low, high),
    duration: () => gsap.utils.random(speed[0], speed[1]),
    ease: "sine.inOut",
    repeat: -1,
    repeatRefresh: true,
  });
}
