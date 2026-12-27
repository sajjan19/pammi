"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./sticky-order.module.css";

/**
 * A "Start an order" button pinned to the bottom of the screen. It stays
 * out of the way until the visitor starts scrolling, then slides up.
 *
 * Not shown on the order page itself, on Check your order (someone there
 * already has an order) or in the admin area.
 */
export function StickyOrder({ label }: { label: string }) {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => {
      // On the home page it waits for the opening to go by: that has its own
      // buttons, and the bar would cover its words.
      const opening = document.querySelector("[data-opening]");
      const passed =
        !opening ||
        opening.getBoundingClientRect().bottom < window.innerHeight * 0.75;
      setShown(window.scrollY > 40 && passed);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  if (
    pathname.startsWith("/order") ||
    pathname.startsWith("/status") ||
    pathname.startsWith("/admin") ||
    // Taken off the page while hidden: Safari on iPhone tints its address bar
    // with the button's pink even when the button is off screen.
    !shown
  ) {
    return null;
  }

  return (
    <div className={styles.bar}>
      <Link href="/order" className={`btn ${styles.button}`}>
        {label}
      </Link>
    </div>
  );
}
