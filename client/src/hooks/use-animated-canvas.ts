import { useEffect, type RefObject } from "react";

export interface CanvasFrame {
  /** Called every animation frame while the canvas is on screen. */
  frame?: (time: number, dt: number) => void;
  /** Called on unmount or before the next setup. */
  dispose?: () => void;
}

/**
 * Sizes a canvas for the device pixel ratio, re-runs `setup` on resize and runs
 * its frame loop only while the canvas is visible and the tab is active.
 * With `animate` false the setup draws once and no loop runs.
 */
export function useAnimatedCanvas(
  ref: RefObject<HTMLCanvasElement>,
  setup: (ctx: CanvasRenderingContext2D, width: number, height: number) => CanvasFrame | void,
  { animate = true, deps = [] as unknown[] } = {},
) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let current: CanvasFrame | void;
    let raf = 0;
    let visible = true;
    let last = performance.now();

    const init = () => {
      current?.dispose?.();
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      current = setup(ctx, rect.width, rect.height);
      if (!animate) current?.frame?.(performance.now(), 0);
    };

    const loop = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (visible && !document.hidden) current?.frame?.(t, dt);
      raf = requestAnimationFrame(loop);
    };

    init();
    const resize = new ResizeObserver(() => init());
    resize.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    if (animate) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      io.disconnect();
      current?.dispose?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, ...deps]);
}
