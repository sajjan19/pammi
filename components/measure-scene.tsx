"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Holds its first child (the dress form) in place for a stretch of scrolling
 * and reports how far through that stretch you are as --p (0 → 1), which the
 * dress form uses to light up each measurement in turn.
 */
export function MeasureScene({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = ref.current;
    if (!scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pinned = scene.firstElementChild as HTMLElement | null;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!pinned) return;
      const top = parseFloat(getComputedStyle(pinned).top) || 0;
      const box = scene.getBoundingClientRect();
      const travel = box.height - pinned.offsetHeight;
      const p = travel > 0 ? (top - box.top) / travel : 1;
      scene.style.setProperty("--p", String(Math.min(1, Math.max(0, p))));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
