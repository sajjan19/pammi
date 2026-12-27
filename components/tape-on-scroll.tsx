"use client";

import { useEffect, useRef } from "react";

/**
 * Sets --p from 0 to 1 as the visitor scrolls, for the dress form's tapes to
 * draw themselves (Scrolltide's "drawn path" pattern).
 *
 * Progress runs from the top of the page until the drawing's middle reaches
 * 40% of the screen, over at least 60% of a screen of scrolling. If the page is too short to scroll that far, it runs
 * over however far the page can scroll, so the tapes always finish. With
 * reduced motion on, they show finished.
 */
export function TapeOnScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = -1;

    const update = () => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const maxScroll = document.documentElement.scrollHeight - vh;
      // Scroll needed to bring the drawing's middle up to 40% of the screen.
      const target = window.scrollY + box.top + box.height / 2 - 0.4 * vh;
      // At least 60% of a screen of scrolling, so it never finishes in a flick.
      const span = Math.max(1, Math.min(Math.max(target, 0.6 * vh), maxScroll * 0.9));
      const p = reduced ? 1 : Math.min(1, Math.max(0, window.scrollY / span));
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      el.style.setProperty("--p", p.toFixed(3));
    };

    // One measurement and one style write per scroll event: cheap enough to
    // do straight away, which keeps the tape exactly with the scroll.
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={ref} style={{ "--p": 0 } as React.CSSProperties}>
      {children}
    </div>
  );
}
