import { business } from "@/lib/content";
import { Icon } from "./icon";
import styles from "./text-quote.module.css";

/**
 * Opens a text to her, ready for a photo. The number is shown too, for
 * anyone on a computer that can't send texts.
 */
export function TextQuote({
  href,
  label,
  hint,
}: {
  href: string | null;
  label: string;
  hint: string;
}) {
  if (!href) return null;

  return (
    <a href={href} className={styles.link}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="camera" size={24} />
      </span>
      <span>
        <strong className={styles.label}>{label}</strong>
        <span className={styles.hint}>
          {hint} <span className={styles.number}>{business.phone}</span>
        </span>
      </span>
    </a>
  );
}
