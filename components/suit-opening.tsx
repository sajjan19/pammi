"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getDictionary } from "@/lib/dictionary";
import { type Lang } from "@/lib/i18n";
import styles from "./suit-opening.module.css";

/**
 * The top of the home page: a suit being made as you scroll. A roll of fabric
 * opens, chalk marks the pieces while the tape measures, scissors cut them
 * out, a sewing machine sews them together, and gold work and a dupatta
 * finish it. Then visitors can try the suit in other colours.
 *
 * Everything follows the scroll, as a progress `p` from 0 (top) to 1 (end):
 *   0.02–0.17  the roll opens
 *   0.20–0.34  chalk marks the pieces while the tapes measure
 *   0.36–0.56  the scissors cut them out, one after another
 *   0.57–0.65  the pieces come together
 *   0.68–0.85  the suit slides under the sewing machine
 *   0.88–0.97  gold work, then the dupatta
 *
 * With reduced motion on, on very short screens, or when large text doesn't
 * fit beside the drawing, it's one plain screen: the headline and the
 * finished suit.
 */

/** When each block of words fades in and out. The first starts on screen. */
const WORDS = [
  [-2, -1, 0.06, 0.09],
  [0.09, 0.12, 0.17, 0.2],
  [0.2, 0.23, 0.33, 0.36],
  [0.36, 0.39, 0.56, 0.59],
  [0.59, 0.62, 0.85, 0.88],
  [0.88, 0.91, 2, 3],
];

/** The scissors' turn, and the order they take the pieces (see PIECES). */
const CUT = { from: 0.365, to: 0.56, order: [4, 3, 2, 0, 1] };
const CUT_TURN = (CUT.to - CUT.from) / CUT.order.length;

/** Where the machine's needle meets the cloth. */
const NEEDLE = { x: 300, y: 400 };

/**
 * The cut pieces: outline, where each lies on the uncut cloth, and its folds.
 * The pattern repeats every 40, so pieces sit whole repeats away from their
 * finished place and always match the cloth around them.
 */
const PIECES = [
  {
    id: "leg-l",
    x: 160,
    y: -200,
    d: "M196 560 C160 640 168 716 200 766 C212 790 214 812 212 836 L262 840 C270 800 286 740 300 672 L300 560 Z",
    folds:
      "M214 600C196 660 206 720 226 770M238 590C222 660 230 730 238 800M264 590C254 660 254 730 250 810M205 640C190 690 206 740 220 780",
  },
  {
    id: "leg-r",
    x: -200,
    y: 0,
    d: "M404 560 C440 640 432 716 400 766 C388 790 386 812 388 836 L338 840 C330 800 314 740 300 672 L300 560 Z",
    folds:
      "M386 600C404 660 394 720 374 770M362 590C378 660 370 730 362 800M336 590C346 660 346 730 350 810M395 640C410 690 394 740 380 780",
  },
  {
    id: "sleeve-l",
    x: 240,
    y: -80,
    d: "M198 138 C172 158 160 196 150 244 L112 402 Q138 420 170 418 L210 240 C214 206 208 172 198 138 Z",
    folds: "M184 180C172 240 156 320 142 396M196 210C186 270 172 340 160 404",
  },
  {
    id: "sleeve-r",
    x: 80,
    y: -80,
    d: "M402 138 C428 158 440 196 450 244 L488 402 Q462 420 430 418 L390 240 C386 206 392 172 402 138 Z",
    folds: "M416 180C428 240 444 320 458 396M404 210C414 270 428 340 440 404",
  },
  {
    id: "body",
    x: -120,
    y: -80,
    d: "M243 118 C248 158 270 186 300 190 C330 186 352 158 357 118 L402 138 C392 172 386 206 390 240 C384 280 378 312 380 344 C392 440 416 530 430 612 Q300 636 170 612 C184 530 208 440 220 344 C222 312 216 280 210 240 C214 206 208 172 198 138 Z",
    folds:
      "M236 350C226 440 212 530 204 606M262 380C256 460 250 540 246 612M364 350C374 440 388 530 396 606M338 380C344 460 350 540 354 612",
  },
];

/** One line round the kameez: side, armhole, neck, armhole, side, hem. */
const SEAM =
  "M170 612 C184 530 208 440 220 344 C222 312 216 280 210 240 C214 206 208 172 198 138 L243 118 C248 158 270 186 300 190 C330 186 352 158 357 118 L402 138 C392 172 386 206 390 240 C384 280 378 312 380 344 C392 440 416 530 430 612 Q300 636 170 612";

const DUPATTA =
  "M338 112 C362 104 392 116 406 144 C428 220 418 300 436 392 C452 482 482 560 488 664 Q492 706 484 742 L424 750 C420 690 414 640 400 566 C384 482 380 420 382 340 C384 262 376 200 350 160 C338 142 330 120 338 112 Z";

/** Gold work: neck, front opening, cuffs, hem and ankles, with thickness. */
const GOLD_LINES: [string, number][] = [
  ["M236 122C242 168 268 198 300 202C332 198 358 168 364 122", 5],
  ["M229 125C236 176 264 208 300 212C336 208 364 176 371 125", 1.8],
  ["M290 204V318L300 332L310 318V204", 2.6],
  ["M300 210V312", 1.6],
  ["M117 386Q142 402 173 400", 5],
  ["M120 374Q145 390 176 388", 1.8],
  ["M483 386Q458 402 427 400", 5],
  ["M480 374Q455 390 424 388", 1.8],
  ["M174 594Q300 618 426 594", 8],
  ["M177 578Q300 602 423 578", 2],
  ["M181 560Q300 584 419 560", 1.8],
  ["M212 822L264 826", 5],
  ["M388 822L336 826", 5],
];

/** Gold flowers: x, y and size. */
const FLOWERS = [
  [272, 236, 10],
  [328, 236, 10],
  [266, 270, 10],
  [334, 270, 10],
  [274, 304, 10],
  [326, 304, 10],
  [300, 352, 14],
  [198, 542, 12],
  [232, 550, 12],
  [266, 555, 12],
  [300, 557, 12],
  [334, 555, 12],
  [368, 550, 12],
  [402, 542, 12],
];

const COLOURS = [
  { id: "pink", value: "#c51a68" },
  { id: "green", value: "#0f6b4c" },
  { id: "blue", value: "#25408f" },
  { id: "orange", value: "#c9561c" },
  { id: "maroon", value: "#7a1632" },
] as const;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const settle = (t: number) => 1 - (1 - t) ** 3;

/** From one angle to another, the short way round. */
const turn = (a: number, b: number, t: number) =>
  a + (((((b - a) % 360) + 540) % 360) - 180) * t;

export function SuitOpening({
  lang,
  intro,
  suitDays,
}: {
  lang: Lang;
  intro: string;
  /** Days a women's Punjabi suit takes. */
  suitDays: number;
}) {
  const t = getDictionary(lang);
  const words = t.home.opening;
  const [colour, setColour] = useState<string>(COLOURS[0].value);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const stage = root.current;
    const pin = stage?.querySelector<HTMLElement>(`.${styles.pin}`);
    if (!stage || !pin) return;

    const one = <T extends Element>(name: string) =>
      stage.querySelector<T>(`[data-part="${name}"]`)!;
    const all = <T extends Element>(name: string) =>
      Array.from(stage.querySelectorAll<T>(`[data-part="${name}"]`));

    const says = all<HTMLElement>("say");
    const suit = one<SVGGElement>("suit");
    const sheet = one<SVGGElement>("sheet");
    const sheetClip = one<SVGRectElement>("sheet-clip");
    const bolt = one<SVGGElement>("bolt");
    const boltCloth = all<SVGRectElement>("bolt-cloth");
    const floor = one<SVGEllipseElement>("floor");
    const holes = all<SVGPathElement>("hole");
    const slits = all<SVGPathElement>("slit");
    const pieces = all<SVGGElement>("piece").map((group, i) => ({
      group,
      ...PIECES[i],
      cloth: group.querySelector<SVGGElement>('[data-part="cloth"]')!,
      deep: group.querySelector<SVGGElement>('[data-part="deep"]')!,
      shadow: group.querySelector<SVGUseElement>('[data-part="shadow"]')!,
      hole: holes[i],
      slit: slits[i],
      length: slits[i].getTotalLength(),
      turn: CUT.order.indexOf(i),
      chalk: group.querySelector<SVGGElement>('[data-part="chalk"]')!,
      chalkLine: group.querySelector<SVGPathElement>(
        '[data-part="chalk-line"]',
      )!,
    }));
    const tapes = all<SVGGElement>("tape");
    const tapeClips = all<SVGRectElement>("tape-clip");
    const stitches = one<SVGPathElement>("stitches");
    const seam = one<SVGPathElement>("seam");
    const seamLength = seam.getTotalLength();
    const handNeedle = one<SVGGElement>("hand-needle");
    const scissors = one<SVGGElement>("scissors");
    const blades = all<SVGGElement>("blade");
    const machine = all<SVGGElement>("machine");
    const needle = one<SVGGElement>("needle");
    const wheel = one<SVGGElement>("wheel");
    const gold = one<SVGGElement>("gold");
    const goldLines = all<SVGPathElement>("gold-line");
    const flowers = all<SVGGElement>("flower");
    const drape = one<SVGRectElement>("drape");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const short = window.matchMedia("(max-height: 519px)");
    let plain = false;
    let current = -1;
    let drawn = -1;
    let last = 0;
    let frame = 0;

    const set = (el: Element, name: string, value: string | number) =>
      el.setAttribute(name, String(value));

    const drawCloth = (p: number) => {
      const open = smooth(range(p, 0.02, 0.17));
      const height = lerp(520, 860, open);
      const roll = lerp(40, 13, open);
      set(sheetClip, "height", height);
      set(bolt, "transform", `translate(0 ${height})`);
      for (const cloth of boltCloth) {
        set(cloth, "y", -roll);
        set(cloth, "height", roll * 2);
      }
      const fall = smooth(range(p, 0.565, 0.64));
      set(sheet, "transform", `translate(0 ${fall * 150})`);
      sheet.style.opacity = String(1 - smooth(range(p, 0.565, 0.62)));
      handNeedle.style.opacity = String(1 - range(p, 0.18, 0.21));

      const measured = 1 - range(p, 0.34, 0.365);
      for (const tape of tapes) tape.style.opacity = String(measured);
      set(tapeClips[0], "width", smooth(range(p, 0.24, 0.3)) * 334);
      set(tapeClips[1], "width", smooth(range(p, 0.26, 0.33)) * 564);
    };

    const drawPieces = (p: number) => {
      pieces.forEach((piece, i) => {
        const from = CUT.from + piece.turn * CUT_TURN;
        // Once cut out, a piece lifts a little off the cloth.
        const free = range(p, from + CUT_TURN * 0.97, from + CUT_TURN * 1.2);
        const wait = (4 - i) * 0.006;
        const move = smooth(range(p, 0.565 + wait, 0.63 + wait));
        const hop = Math.sin(move * Math.PI);
        piece.group.style.visibility = p >= 0.17 ? "visible" : "hidden";
        set(
          piece.group,
          "transform",
          `translate(${piece.x * (1 - move) - free * (1 - move) * 4} ${piece.y * (1 - move) - hop * 22 - free * (1 - move) * 6}) rotate(${hop * (i % 2 ? 7 : -7)} 300 420)`,
        );
        set(
          piece.chalkLine,
          "stroke-dashoffset",
          1 - range(p, 0.2 + i * 0.016, 0.26 + i * 0.016),
        );
        set(piece.slit, "stroke-dashoffset", 1 - cutSoFar(p, piece.turn));
        piece.chalk.style.opacity = String(1 - range(p, 0.61, 0.65));
        piece.cloth.style.opacity = free > 0 ? "1" : "0";
        piece.deep.style.opacity = String(free);
        piece.hole.style.opacity = free > 0 ? "1" : "0";
        piece.shadow.style.opacity = String(free * (1 - move) * 0.22);
      });
    };

    /** How far round a piece the scissors are. They spend the first part of
        each turn moving across to it. */
    const cutSoFar = (p: number, turnIndex: number) => {
      const from = CUT.from + turnIndex * CUT_TURN;
      return range(p, from + CUT_TURN * 0.2, from + CUT_TURN * 0.97);
    };

    /** The scissors' place and direction, part way round a piece. */
    const onOutline = (piece: (typeof pieces)[number], part: number) => {
      const at = piece.length * part;
      const point = piece.slit.getPointAtLength(at);
      const a = piece.slit.getPointAtLength(Math.max(0, at - 14));
      const b = piece.slit.getPointAtLength(Math.min(piece.length, at + 14));
      return {
        x: point.x + piece.x,
        y: point.y + piece.y,
        angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      };
    };

    const drawScissors = (p: number) => {
      const shown =
        range(p, CUT.from - 0.02, CUT.from) * (1 - range(p, CUT.to, 0.58));
      scissors.style.opacity = String(shown);
      scissors.style.visibility = shown > 0 ? "visible" : "hidden";
      if (!shown) return;

      const turns = CUT.order.length;
      const now = Math.min(
        turns - 1,
        Math.max(0, Math.floor((p - CUT.from) / CUT_TURN)),
      );
      const piece = pieces[CUT.order[now]];
      const part = cutSoFar(p, now);
      let place = onOutline(piece, part);
      if (part === 0) {
        // On the way over from the piece before, or in from the side.
        const before = now
          ? onOutline(pieces[CUT.order[now - 1]], 1)
          : { x: 520, y: 60, angle: 160 };
        const from = CUT.from + now * CUT_TURN;
        const over = smooth(range(p, from, from + CUT_TURN * 0.2));
        place = {
          x: lerp(before.x, place.x, over),
          y: lerp(before.y, place.y, over),
          angle: turn(before.angle, place.angle, over),
        };
      }
      const away = range(p, CUT.to, 0.58);
      set(
        scissors,
        "transform",
        `translate(${place.x + away * 60} ${place.y - away * 40}) rotate(${place.angle}) scale(1.45)`,
      );
      // A snip every 46 along the line.
      const snip = Math.abs(Math.sin(((part * piece.length) / 46) * Math.PI));
      const open = part > 0 && part < 1 ? 3 + snip * 15 : 12;
      set(blades[0], "transform", `rotate(${open} -40 0)`);
      set(blades[1], "transform", `rotate(${-open} -40 0)`);
    };

    const drawSewing = (p: number) => {
      const sewn = range(p, 0.68, 0.85);
      set(stitches, "stroke-dashoffset", 1 - sewn);
      const at = seamLength * sewn;
      const point = seam.getPointAtLength(at);

      // At rest the suit fills the drawing. While it's sewn it gets smaller,
      // and moves so the seam is always under the needle.
      const near = smooth(range(p, 0.59, 0.64));
      const under =
        smooth(range(p, 0.635, 0.68)) * (1 - smooth(range(p, 0.855, 0.9)));
      const scale = lerp(1 + 0.17 * near, 0.72, under);
      const fromX = lerp(300, point.x, under);
      const fromY = lerp(lerp(440, 472, near), point.y, under);
      const toX = lerp(300, NEEDLE.x, under);
      const toY = lerp(440, NEEDLE.y, under);
      set(
        suit,
        "transform",
        `translate(${toX} ${toY}) scale(${scale}) translate(${-fromX} ${-fromY})`,
      );
      set(floor, "opacity", 0.14 * range(p, 0.6, 0.64) * (1 - under));

      const here =
        smooth(range(p, 0.625, 0.67)) * (1 - smooth(range(p, 0.855, 0.89)));
      for (const part of machine) {
        // Solid almost at once, so the suit never shows through it.
        part.style.opacity = String(clamp(here * 6));
        part.style.visibility = here > 0 ? "visible" : "hidden";
        set(part, "transform", `translate(${(1 - here) * 260} 0)`);
      }
      const running = sewn > 0 && sewn < 1;
      const dip = running ? Math.abs(Math.sin((at / 18) * Math.PI)) : 1;
      set(needle, "transform", `translate(0 ${-dip * 20})`);
      set(wheel, "transform", `rotate(${at * 1.4} 544 232)`);
    };

    const drawFinish = (p: number) => {
      gold.style.visibility = p > 0.88 ? "visible" : "hidden";
      goldLines.forEach((line, i) =>
        set(
          line,
          "stroke-dashoffset",
          1 - smooth(range(p, 0.885 + i * 0.003, 0.93 + i * 0.003)),
        ),
      );
      flowers.forEach((flower, i) => {
        const grown = settle(range(p, 0.9 + i * 0.003, 0.93 + i * 0.003));
        const [x, y] = FLOWERS[i];
        set(
          flower,
          "transform",
          `translate(${x} ${y}) scale(${grown}) rotate(${(1 - grown) * 90})`,
        );
      });
      set(drape, "height", smooth(range(p, 0.915, 0.975)) * 720);
    };

    const moveWords = (p: number) => {
      says.forEach((say, i) => {
        const [a, b, c, d] = WORDS[i];
        const shown = settle(range(p, a, b));
        const gone = range(p, c, d);
        const opacity = shown * (1 - gone);
        say.style.opacity = String(opacity);
        say.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        say.style.transform = `translate3d(0, ${(1 - shown - gone) * 26}px, 0)`;
      });
    };

    const draw = (p: number) => {
      drawn = p;
      drawCloth(p);
      drawPieces(p);
      drawScissors(p);
      drawSewing(p);
      drawFinish(p);
      // The plain screen shows the finished suit beside the headline.
      moveWords(plain ? 0 : p);
    };

    const measure = () => {
      delete stage.dataset.plain;
      plain =
        still.matches ||
        short.matches ||
        says.some((say) => say.scrollHeight > say.clientHeight + 1);
      if (plain) stage.dataset.plain = "";
      current = drawn = -1;
    };

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      const stageBox = stage.getBoundingClientRect();
      const pinBox = pin.getBoundingClientRect();
      const target = plain
        ? 1
        : clamp(
            (pinBox.top - stageBox.top) /
              Math.max(1, stageBox.height - pinBox.height),
          );
      const step = Math.min(50, time - last);
      last = time;
      current =
        current < 0 || plain
          ? target
          : lerp(current, target, 1 - Math.exp(-step / 90));
      if (Math.abs(current - target) < 0.0002) current = target;
      // Only touch the page when the progress actually moved.
      if (current !== drawn) draw(current);
    };

    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.documentElement);
    sizes.observe(says[0]);
    still.addEventListener("change", measure);
    // Runs only while the opening is on screen.
    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    watcher.observe(stage);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      watcher.disconnect();
      still.removeEventListener("change", measure);
    };
  }, []);

  return (
    <section
      ref={root}
      className={styles.stage}
      style={{ "--cloth": colour } as React.CSSProperties}
      // The "Start an order" bar waits until this has gone by.
      data-opening
    >
      <div className={styles.pin}>
        <Drawing />

        <div className={styles.say} data-part="say">
          <span className={styles.place}>{t.home.heroPlace}</span>
          <h1 className={styles.title}>
            {t.home.heroLine1} <br />
            {t.home.heroLine2}
          </h1>
          <p>{intro}</p>
          <div className={styles.actions}>
            <Link href="/order" className="btn">
              {t.common.startOrder}
            </Link>
            <Link href="/gallery" className="btn btn-outline">
              {t.home.seeWork}
            </Link>
          </div>
        </div>
        <div className={styles.say} data-part="say">
          <h2 className={styles.title}>{words.fabricTitle}</h2>
          <p>{words.fabricText}</p>
        </div>
        <div className={styles.say} data-part="say">
          <h2 className={styles.title}>{words.measureTitle}</h2>
          <p>{words.measureText}</p>
        </div>
        <div className={styles.say} data-part="say">
          <h2 className={styles.title}>{words.cutTitle}</h2>
          <p>{words.cutText}</p>
        </div>
        <div className={styles.say} data-part="say">
          <h2 className={styles.title}>{words.sewTitle}</h2>
          <p>{words.sewText(suitDays)}</p>
        </div>
        <div className={styles.say} data-part="say">
          <h2 className={styles.title}>{words.doneTitle}</h2>
          <p>{words.doneText}</p>
          <div className={styles.actions}>
            <Link href="/order" className="btn">
              {t.common.startOrder}
            </Link>
          </div>
          <div
            className={styles.colours}
            role="group"
            aria-label={words.tryColour}
          >
            <span aria-hidden="true">{words.tryColour}</span>
            {COLOURS.map(({ id, value }) => (
              <button
                key={id}
                type="button"
                aria-label={words.colours[id]}
                aria-pressed={colour === value}
                onClick={() => setColour(value)}
              >
                <span style={{ background: value }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The drawing as it is at the very start: the roll, half open. */
function Drawing() {
  return (
    <svg
      className={styles.art}
      viewBox="-20 -10 640 900"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="so-buti"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <g fill="#f5c842" opacity="0.62">
            {[10, 30].map((c) => (
              <g key={c}>
                <circle cx={c} cy={c - 2.6} r="1.7" />
                <circle cx={c} cy={c + 2.6} r="1.7" />
                <circle cx={c - 2.6} cy={c} r="1.7" />
                <circle cx={c + 2.6} cy={c} r="1.7" />
              </g>
            ))}
          </g>
        </pattern>
        <pattern
          id="so-ticks"
          width="20"
          height="26"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M2 0v11M7 0v6M12 0v6M17 0v6"
            stroke="#24121a"
            strokeWidth="1.2"
          />
        </pattern>
        <linearGradient id="so-fold" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.2" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="so-light" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.14" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0.05" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0.09" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="so-roll" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#000" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="so-silk" x1="0" x2="1">
          <stop offset="0" stopColor="#dda520" />
          <stop offset="0.3" stopColor="#fbdc74" />
          <stop offset="0.55" stopColor="#eab935" />
          <stop offset="0.8" stopColor="#fbe08a" />
          <stop offset="1" stopColor="#d59c1a" />
        </linearGradient>
        <linearGradient id="so-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5f1f3" />
          <stop offset="0.5" stopColor="#a99aa1" />
          <stop offset="1" stopColor="#5d4a53" />
        </linearGradient>
        <clipPath id="so-sheet">
          <rect data-part="sheet-clip" width="600" height="520" />
        </clipPath>
        {[0, 1].map((i) => (
          <clipPath key={i} id={`so-tape-${i}`}>
            <rect data-part="tape-clip" x="30" y="-20" width="0" height="80" />
          </clipPath>
        ))}
        <clipPath id="so-drape">
          <rect data-part="drape" x="280" y="80" width="260" height="0" />
        </clipPath>
        <clipPath id="so-dupatta">
          <path d={DUPATTA} />
        </clipPath>
        {PIECES.map(({ id, d }) => (
          <clipPath key={id} id={`so-clip-${id}`}>
            <path d={d} />
          </clipPath>
        ))}
        <mask
          id="so-sewn"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="600"
          height="900"
        >
          <path
            data-part="stitches"
            d={SEAM}
            fill="none"
            stroke="#fff"
            strokeWidth="14"
            pathLength="1"
            strokeDasharray="1 1"
            strokeDashoffset="1"
          />
        </mask>
      </defs>

      <g data-part="sheet">
        <g clipPath="url(#so-sheet)">
          <rect width="600" height="860" fill="var(--cloth)" />
          <rect width="600" height="860" fill="url(#so-buti)" />
          <rect width="600" height="860" fill="url(#so-light)" />
          <g stroke="#f5c842" opacity="0.85">
            <path d="M7 0V860M593 0V860" strokeWidth="5" />
            <path d="M14 0V860M586 0V860" strokeWidth="1.2" />
          </g>
          {/* The scissors' cuts, and the holes the pieces leave. */}
          {PIECES.map(({ id, x, y, d }) => (
            <g key={id} transform={`translate(${x} ${y})`}>
              <path data-part="hole" d={d} fill="var(--cream)" opacity="0" />
              <path
                data-part="slit"
                d={d}
                fill="none"
                stroke="var(--cream)"
                strokeWidth="4"
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            </g>
          ))}
        </g>
        <g data-part="bolt" transform="translate(0 520)">
          <rect x="-16" y="-9" width="632" height="18" rx="9" fill="#8a5a33" />
          {["var(--cloth)", "url(#so-roll)"].map((fill) => (
            <rect
              key={fill}
              data-part="bolt-cloth"
              y="-40"
              width="600"
              height="80"
              rx="5"
              fill={fill}
            />
          ))}
        </g>
      </g>

      <MachineBase />

      <g data-part="suit">
        <ellipse
          data-part="floor"
          cx="300"
          cy="862"
          rx="150"
          ry="12"
          fill="#24121a"
          opacity="0"
        />
        {PIECES.map(({ id, d, folds }) => (
          <g key={id} data-part="piece" visibility="hidden">
            <path
              data-part="shadow"
              d={d}
              fill="#24121a"
              opacity="0"
              transform="translate(9 13)"
            />
            <g data-part="cloth" opacity="0">
              <path d={d} fill="var(--cloth)" />
              <path d={d} fill="url(#so-buti)" />
            </g>
            <g data-part="deep" opacity="0" clipPath={`url(#so-clip-${id})`}>
              {id.startsWith("leg") && (
                <path d={d} fill="#24121a" opacity="0.16" />
              )}
              <path d={d} fill="url(#so-fold)" />
              <path
                d={folds}
                fill="none"
                stroke="#24121a"
                strokeOpacity="0.2"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d={d}
                fill="none"
                stroke="#24121a"
                strokeOpacity="0.35"
                strokeWidth="2.5"
              />
            </g>
            <mask
              id={`so-chalk-${id}`}
              maskUnits="userSpaceOnUse"
              x="-300"
              y="-300"
              width="1300"
              height="1500"
            >
              <path
                data-part="chalk-line"
                d={d}
                fill="none"
                stroke="#fff"
                strokeWidth="12"
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            </mask>
            <g data-part="chalk" mask={`url(#so-chalk-${id})`}>
              <path
                d={d}
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeDasharray="9 7"
              />
            </g>
          </g>
        ))}

        <g
          data-part="gold"
          fill="none"
          stroke="#f5c842"
          strokeLinecap="round"
          visibility="hidden"
        >
          {GOLD_LINES.map(([d, width]) => (
            <path
              key={d}
              data-part="gold-line"
              d={d}
              strokeWidth={width}
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset="1"
            />
          ))}
          {FLOWERS.map(([x, y, r]) => (
            <g
              key={`${x}-${y}`}
              data-part="flower"
              fill="#f5c842"
              stroke="none"
            >
              {[0, 60, 120, 180, 240, 300].map((turn) => (
                <ellipse
                  key={turn}
                  cy={-r * 0.62}
                  rx={r * 0.27}
                  ry={r * 0.44}
                  transform={`rotate(${turn})`}
                />
              ))}
              <circle r={r * 0.2} fill="#fff6d8" />
            </g>
          ))}
        </g>

        <g mask="url(#so-sewn)" fill="none" strokeDasharray="11 7">
          <path
            d={SEAM}
            stroke="#24121a"
            strokeOpacity="0.28"
            strokeWidth="3.4"
            transform="translate(1.2 1.6)"
          />
          <path
            data-part="seam"
            d={SEAM}
            stroke="#ffe08a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        <g clipPath="url(#so-drape)">
          <g clipPath="url(#so-dupatta)">
            <path d={DUPATTA} fill="url(#so-silk)" />
            <path
              d="M352 100C404 200 372 330 412 470S446 680 448 760M340 130C392 220 378 350 400 480S430 690 432 760M380 100C420 220 402 330 434 460S470 660 470 760"
              fill="none"
              stroke="#9a6c08"
              strokeOpacity="0.3"
              strokeWidth="3"
            />
            <path
              d="M414 706L496 696M415 716L496 706M417 738L496 728"
              fill="none"
              stroke="var(--cloth)"
              strokeWidth="4"
            />
          </g>
          <path
            d="M428 750v18M438 749v18M448 747v18M458 746v18M468 744v18M478 743v18"
            stroke="var(--cloth)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </g>

      <MachineTop />

      {/* Tape measures: across the chest, then down the length. */}
      {[
        { at: "translate(0 206)", length: 330 },
        { at: "translate(342 0) rotate(90)", length: 560 },
      ].map(({ at, length }, i) => (
        <g
          key={at}
          data-part="tape"
          transform={at}
          clipPath={`url(#so-tape-${i})`}
        >
          <rect
            x="30"
            width={length}
            height="26"
            rx="3"
            fill="#fff6d8"
            stroke="#d9a21b"
          />
          <rect x="30" width={length} height="26" fill="url(#so-ticks)" />
          <g fontSize="10" fontWeight="700" fill="#c51a68" textAnchor="middle">
            {Array.from({ length: length / 20 - 1 }, (_, n) => (
              <text key={n} x={51 + n * 20} y="22">
                {n + 1}
              </text>
            ))}
          </g>
          <rect x="30" y="-1" width="12" height="28" fill="#8b7a82" />
        </g>
      ))}

      <Scissors />

      <g data-part="hand-needle">
        <path
          d="M395.9 153.9C325.9 173.9 335.9 263.9 265.9 223.9S205.9 113.9 145.9 189.9"
          fill="none"
          stroke="#d9a21b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <g transform="translate(470 96) rotate(-38) scale(1.25)">
          <path
            d="M0 0L-16 -3.4L-78 -4.6Q-86 -4.4 -86 0Q-86 4.4 -78 4.6L-16 3.4Z"
            fill="url(#so-steel)"
            stroke="#4a3640"
            strokeWidth="0.8"
          />
          <rect
            x="-80"
            y="-1.5"
            width="14"
            height="3"
            rx="1.5"
            fill="#fbe9ee"
          />
        </g>
      </g>
    </svg>
  );
}

/** Tailor's scissors, pointing right, with the cut at 0,0. */
function Scissors() {
  return (
    <g data-part="scissors" visibility="hidden">
      {[1, -1].map((side) => (
        <g key={side} data-part="blade">
          <g transform={`scale(1 ${side})`}>
            <path
              d="M-46 -6C-20 -8 8 -4 26 1L-44 6Z"
              fill="url(#so-steel)"
              stroke="#4a3640"
              strokeWidth="0.8"
            />
            <path
              d="M-40 0C-56 4 -64 10 -74 15"
              fill="none"
              stroke="#24121a"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <ellipse
              cx="-94"
              cy="21"
              rx="21"
              ry="13"
              fill="none"
              stroke="#24121a"
              strokeWidth="7.5"
              transform="rotate(-10 -94 21)"
            />
            <path
              d="M-112 18C-106 9 -92 7 -82 11"
              fill="none"
              stroke="#f5c842"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}
      <circle cx="-40" r="4.5" fill="#f5c842" stroke="#24121a" />
    </g>
  );
}

/** The sewing machine comes in two parts, so the suit can slide between:
    the base goes behind it, and the arm and needle in front. */
function MachineBase() {
  return (
    <g data-part="machine" visibility="hidden">
      <rect x="112" y="446" width="444" height="22" rx="6" fill="#8a5a33" />
      <rect
        x="112"
        y="446"
        width="444"
        height="7"
        rx="3.5"
        fill="#fff"
        opacity="0.18"
      />
      <rect x="124" y="402" width="420" height="46" rx="12" fill="#24121a" />
      <path
        d="M144 436H524"
        stroke="#f5c842"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

function MachineTop() {
  return (
    <g data-part="machine" visibility="hidden">
      {/* Spool, and the thread down to the needle. */}
      <path d="M414 130V174" stroke="#a99aa1" strokeWidth="4" />
      <rect x="398" y="138" width="32" height="32" rx="3" fill="#f5c842" />
      <path
        d="M398 146H430M398 153H430M398 160H430"
        stroke="#d9a21b"
        strokeWidth="1.6"
      />
      <path
        d="M394 136H434M394 172H434"
        stroke="#8a5a33"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M398 150C360 142 320 146 292 170"
        fill="none"
        stroke="#d9a21b"
        strokeWidth="2"
      />

      {/* Turning wheel */}
      <rect x="522" y="222" width="14" height="20" fill="#5d4a53" />
      <g data-part="wheel">
        <circle
          cx="544"
          cy="232"
          r="32"
          fill="none"
          stroke="#24121a"
          strokeWidth="9"
        />
        <path d="M544 202V262M514 232H574" stroke="#24121a" strokeWidth="6" />
        <circle cx="544" cy="232" r="8" fill="#f5c842" />
        <circle cx="544" cy="205" r="3" fill="#f5c842" />
      </g>

      {/* Needle and foot */}
      <g data-part="needle">
        <rect x="295.5" y="300" width="9" height="66" rx="2" fill="#a99aa1" />
        <path d="M298 364H302L300.6 402H299.4Z" fill="#5d4a53" />
        <path d="M300 320V388" stroke="#f5c842" strokeWidth="1.4" />
      </g>
      <rect x="311" y="310" width="6" height="78" fill="#96707e" />
      <path
        d="M282 390Q282 386 288 386H322Q328 386 328 390L332 397H278Z"
        fill="#cfc3c9"
        stroke="#5d4a53"
      />

      {/* Arm, head and column */}
      <path
        d="M262 198Q262 172 290 172H470Q528 172 528 230V404H436C436 330 442 268 400 262H346Q336 262 336 276V318Q336 326 328 326H272Q262 326 262 316Z"
        fill="#24121a"
      />
      <path
        d="M274 190Q278 181 292 181H468Q506 182 516 214"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.28"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M272 206Q272 196 286 196H466Q506 196 506 236V390H456C454 316 450 254 402 248H340Q324 248 324 264V312H272Z"
        fill="none"
        stroke="#f5c842"
        strokeWidth="1.8"
      />
      <text
        x="394"
        y="229"
        textAnchor="middle"
        fontSize="22"
        fill="#f5c842"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Pammi Bhenji
      </text>
      <g fill="#f5c842">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <ellipse
            key={angle}
            cx="298"
            cy="270"
            rx="3.4"
            ry="6"
            transform={`rotate(${angle} 298 280)`}
          />
        ))}
        <circle cx="298" cy="280" r="2.6" fill="#fff6d8" />
      </g>
    </g>
  );
}
