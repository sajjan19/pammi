/**
 * A tailor's dress form with a gold tape round the chest, waist and hips,
 * and a line down the side for length — what Pammi measures at a fitting.
 *
 * It shows what *she* measures; it's not a guide for doing it yourself.
 *
 * Inside <TapeOnScroll> the tapes draw themselves as you scroll; on its own
 * (no --p set) everything shows finished.
 */
/** Each tape: its shape, and the point in the scroll (0 to 1) it starts. */
const TAPES = [
  { id: "chest", d: "M106 108a62 8 0 1 0 124 0a62 8 0 1 0 -124 0", at: 0 },
  { id: "waist", d: "M124 168a44 6 0 1 0 88 0a44 6 0 1 0 -88 0", at: 0.25 },
  { id: "hips", d: "M110 224a58 8 0 1 0 116 0a58 8 0 1 0 -116 0", at: 0.5 },
  { id: "length", d: "M252 72v178", at: 0.75 },
];

/** Dash offset for a tape that draws over a quarter of the scroll from `at`. */
const drawn = (at: number) =>
  `calc(1 - clamp(0, (var(--p, 1) - ${at}) * 4, 1))`;

/** Opacity that comes up just as the tape before it finishes. */
const shown = (at: number) => `clamp(0, (var(--p, 1) - ${at}) * 12, 1)`;

export function DressForm({
  labels,
}: {
  labels: { chest: string; waist: string; hips: string; length: string };
}) {
  const label = {
    fontFamily: "var(--font-body)",
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: "0.08em",
    fill: "var(--wine)",
  } as const;

  return (
    <svg
      viewBox="0 0 340 340"
      width="100%"
      style={{ maxWidth: 340, display: "block", margin: "0 auto" }}
      role="img"
      aria-label={`${labels.chest}, ${labels.waist}, ${labels.hips}, ${labels.length}`}
    >
      {/* Stand */}
      <path
        d="M168 252v56"
        stroke="var(--slate)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M168 306 132 326M168 306l36 20M168 306v22"
        stroke="var(--slate)"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Neck and knob */}
      <circle cx="168" cy="34" r="8" fill="var(--slate)" />
      <rect x="157" y="42" width="22" height="24" rx="4" fill="var(--wine)" />

      {/* Body */}
      <path
        d="M120 72c14-8 34-10 48-10s34 2 48 10c10 6 14 22 12 40-2 20-14 34-18 58-4 22 12 34 14 58 1 14-4 24-10 26H122c-6-2-11-12-10-26 2-24 18-36 14-58-4-24-16-38-18-58-2-18 2-34 12-40Z"
        fill="var(--wine)"
      />
      {/* A seam down the middle */}
      <path
        d="M168 66v186"
        stroke="rgba(253,248,240,0.35)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* How far each tape has drawn, from --p (0 to 1, set from scroll by
          <TapeOnScroll>). Chest, waist, hips, then length, each in its own
          slice of the scroll. A solid copy of each line, drawn in, masks the
          dashed tape so its stitches stay evenly spaced. */}
      <defs>
        {TAPES.map((tape) => (
          <mask key={tape.id} id={`tape-${tape.id}`} maskUnits="userSpaceOnUse">
            <path
              d={tape.d}
              fill="none"
              stroke="#fff"
              strokeWidth="8"
              pathLength={1}
              strokeDasharray="1 1"
              style={{ strokeDashoffset: drawn(tape.at) }}
            />
          </mask>
        ))}
      </defs>

      {/* Tape round the chest, waist and hips */}
      <g
        fill="none"
        stroke="var(--gold-bright)"
        strokeWidth="3"
        strokeDasharray="6 4"
      >
        <ellipse cx="168" cy="108" rx="62" ry="8" mask="url(#tape-chest)" />
        <ellipse cx="168" cy="168" rx="44" ry="6" mask="url(#tape-waist)" />
        <ellipse cx="168" cy="224" rx="58" ry="8" mask="url(#tape-hips)" />
      </g>

      {/* Leader lines and labels, appearing as each tape finishes */}
      <g stroke="var(--gold)" strokeWidth="1.5">
        <path d="M106 108H70" style={{ opacity: shown(0.2) }} />
        <path d="M124 168H70" style={{ opacity: shown(0.45) }} />
        <path d="M110 224H70" style={{ opacity: shown(0.7) }} />
      </g>
      <text
        x="64"
        y="112"
        textAnchor="end"
        style={{ ...label, opacity: shown(0.2) }}
      >
        {labels.chest}
      </text>
      <text
        x="64"
        y="172"
        textAnchor="end"
        style={{ ...label, opacity: shown(0.45) }}
      >
        {labels.waist}
      </text>
      <text
        x="64"
        y="228"
        textAnchor="end"
        style={{ ...label, opacity: shown(0.7) }}
      >
        {labels.hips}
      </text>

      {/* Length, down the right-hand side */}
      <g stroke="var(--gold)" strokeWidth="1.5" fill="none">
        <path d="M252 72v178" strokeDasharray="5 4" mask="url(#tape-length)" />
        <path d="M245 72h14M245 250h14" style={{ opacity: shown(0.95) }} />
      </g>
      <text x="264" y="166" style={{ ...label, opacity: shown(0.95) }}>
        {labels.length}
      </text>
    </svg>
  );
}
