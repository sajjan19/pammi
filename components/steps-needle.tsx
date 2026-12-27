"use client";

import { useEffect, useRef } from "react";
import styles from "./steps-needle.module.css";

/**
 * A needle that sews through the "How it works" steps as you scroll, with
 * gold thread trailing behind it. Scrolling down sews forward through 1, 2,
 * 3 and 4; scrolling back up un-sews. Each step lights up as the needle
 * reaches it.
 *
 * Scroll-linked rather than timed (Scrolltide's "drawn path" pattern): the
 * stitching moves only as fast as the visitor scrolls, so it never runs
 * ahead of them or finishes off screen.
 *
 * Sits inside the steps list. It measures each step's icon (marked with
 * `data-step-icon`), so it follows the steps across a row on a wide screen
 * or down a column on a phone. With reduced motion on, the steps simply
 * show as finished.
 */

/**
 * Progress starts when the list's top reaches 85% of the screen, and is
 * complete when the last step reaches 70% of the screen (down a column) or the
 * list's middle reaches 35% (across a row).
 */
const START = 0.85;
const END_ROW = 0.35;
const END_COLUMN = 0.7;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function StepsNeedle() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = ref.current;
    const list = track?.parentElement;
    if (!track || !list) return;

    const steps = Array.from(list.querySelectorAll<HTMLElement>("[data-step-icon]"));
    const items = steps.map((icon) => icon.closest("li") as HTMLElement);
    const needle = track.querySelector<HTMLElement>(`.${styles.needle}`)!;
    const thread = track.querySelector<HTMLElement>(`.${styles.thread}`)!;

    let vertical = false;
    let stops: number[] = [];
    let frame = 0;
    let last = -1;

    const measure = () => {
      const box = list.getBoundingClientRect();
      const icons = steps.map((icon) => icon.getBoundingClientRect());
      if (icons.length < 2) return;

      // Side by side if the first two icons share a row.
      vertical = Math.abs(icons[0].top - icons[1].top) > 4;
      track.dataset.layout = vertical ? "vertical" : "horizontal";
      stops = icons.map((icon) =>
        vertical
          ? icon.top + icon.height / 2 - box.top
          : icon.left + icon.width / 2 - box.left,
      );
      // Across a row, the needle carries on to the end of the line.
      if (!vertical) stops.push(box.width);
      last = -1;
      update();
    };

    // Position along the stops for a progress from 0 to 1.
    const at = (p: number) => {
      const legs = stops.length - 1;
      const u = p * legs;
      const i = Math.min(legs - 1, Math.floor(u));
      return stops[i] + (stops[i + 1] - stops[i]) * (u - i);
    };

    const update = () => {
      frame = 0;
      if (!stops.length) return;

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const box = list.getBoundingClientRect();
      const vh = window.innerHeight;
      const span = vertical
        ? (START - END_COLUMN) * vh + stops[stops.length - 1]
        : (START - END_ROW) * vh + box.height * 0.5;
      const p = reduced ? 1 : clamp((START * vh - box.top) / span);

      // Only touch the page when the progress actually moved.
      if (Math.abs(p - last) < 0.001) return;
      last = p;

      const pos = at(p);
      const from = stops[0];
      if (vertical) {
        needle.style.transform = `translate(0, ${pos}px) rotate(90deg)`;
        thread.style.top = `${from}px`;
        thread.style.height = `${pos - from}px`;
      } else {
        needle.style.transform = `translate(${pos}px, 0)`;
        thread.style.width = `${pos}px`;
      }

      // A step is sewn once the needle's tip has reached its icon.
      items.forEach((item, i) => {
        item.toggleAttribute("data-lit", pos >= stops[i] - 2);
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <span ref={ref} aria-hidden="true" className={styles.track}>
      <span className={styles.thread} />
      <span className={styles.needle}>
        <svg width="54" height="12" viewBox="0 0 54 12">
          <path
            d="M54 6 46 3.6H4.5a2.4 2.4 0 0 0 0 4.8H46Z"
            fill="var(--slate)"
          />
          <ellipse cx="9" cy="6" rx="3.4" ry="1" fill="var(--white)" />
        </svg>
      </span>
    </span>
  );
}
