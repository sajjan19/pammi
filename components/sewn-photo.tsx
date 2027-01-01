"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "./sewn-photo.module.css";

/** The line of stitches: clockwise from the top left, just inside the edge.
    The same path is in sewn-photo.module.css, where the needle follows it. */
const PATH =
  "M16 10H384A6 6 0 0 1 390 16V484A6 6 0 0 1 384 490H16A6 6 0 0 1 10 484V16A6 6 0 0 1 16 10Z";

/**
 * A 4:5 picture that gets sewn onto the page once it's in view: a needle
 * goes round the edge and leaves a row of gold stitches behind it. With
 * reduced motion, or without JavaScript, it's simply already sewn on.
 */
export function SewnPhoto({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const maskId = useId();

  useEffect(() => {
    const photo = ref.current;
    if (!photo) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        photo.dataset.sewing = "";
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(photo);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={styles.photo}>
      {children}
      <svg viewBox="0 0 400 500" className={styles.sewing} aria-hidden="true">
        {/* Uncovers the stitches up to where the needle has reached. */}
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="400"
          height="500"
        >
          <path
            d={PATH}
            pathLength={1}
            className={styles.reveal}
            fill="none"
            stroke="#fff"
            strokeWidth="8"
          />
        </mask>
        <path d={PATH} className={styles.stitches} mask={`url(#${maskId})`} />

        {/* Drawn pointing right, with its eye at 0,0 where the thread is. */}
        <g className={styles.needle}>
          <g transform="scale(1.6)">
            <path
              d="M-5 0C-5-3 0-3.4 6-3L50 0 6 3C0 3.4-5 3-5 0Z"
              fill="#eef0f4"
              stroke="#6d7280"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <path
              d="M-1.5 0H5"
              stroke="#6d7280"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
