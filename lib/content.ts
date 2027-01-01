/**
 * ─────────────────────────────────────────────────────────────
 *  EDIT THIS FILE TO CHANGE THE SITE.
 *
 *  Everything a non-developer would want to change lives here:
 *  business details, garments, prices and policy text.
 *
 *  The Punjabi words live alongside in lib/content-pa.ts. Prices,
 *  days and pictures are only ever set here, so changing one here
 *  changes it in both languages.
 *
 *  Keep the words short. Many visitors read slowly or in their
 *  second language — one plain sentence beats a paragraph.
 *
 *  Anything marked TODO is a placeholder — swap in the real value.
 * ─────────────────────────────────────────────────────────────
 */

import type { IconName } from "@/components/icon";

export const business = {
  name: "Pammi Bhenji's Tailoring & Alterations",
  /**
   * The name as a logo lockup: `shortName` large, `trade` small underneath.
   * Shown in the header and footer. `shortName` alone also goes in tab
   * titles, where the full name gets cut off. Both stay in English in
   * Punjabi mode — they're the business's name, as on the logo.
   */
  shortName: "Pammi Bhenji",
  trade: "Tailoring & Alterations",
  /** Her full name. "Pammi" is what everyone calls her. */
  tailor: "Parmjit Kaur Sajjan",
  tagline: "Indian Suits, Stitched to Measure",
  /** Shown in the hero, the footer and search results. Keep it short. */
  intro:
    "She makes all kinds of suits, mostly Indian suits for women, men and kids. Alterations on any clothes too.",
  /** What Google shows under the site's name. Say what and where. */
  searchDescription:
    "Punjabi suits, alterations and repairs in South Vancouver, BC. Pammi Bhenji is a home-based tailor who has been sewing for 50+ years.",
  /** Shown on the Contact page and in the footer. */
  city: "South Vancouver, BC",

  // Home-based tailors usually don't publish an address. Set to true only
  // once she's happy for it to be public.
  showAddress: false,
  address: "TODO: address",
  addressNote: "She works from home. You'll get the address once your order is confirmed.",

  // Set any of these to null to hide them across the site.
  email: "parmjitksajjan@gmail.com" as string | null,
  phone: "672-999-3798" as string | null,
  /** Set to false if the phone above can't get texts with photos. */
  acceptsTexts: true,
  /** Digits only, with country code — used for the WhatsApp link. */
  whatsapp: null as string | null,
  instagram: null as string | null,

  /** Languages she's comfortable talking in. Shown on the contact page. */
  languages: ["Punjabi", "Hindi", "English"],

  /**
   * The logo badge, as a file in /public. Set to null to fall back to a
   * simple drawn needle mark.
   *
   * The badge already contains the business name, so at header size the
   * wording inside it reads as texture rather than text — that's expected,
   * and the name is still spelled out beside it.
   */
  logoSrc: null as string | null,
};

/* ── About her ─────────────────────────────────────────────── */

export const about = {
  /** A couple of short paragraphs about her. */
  story: [
    "Pammi grew up in Nawanshahr, Punjab, in a house full of sewing. She learned by watching her mother and her four older sisters sew.",
    "At 18 she moved to Canada and brought it all with her. After 50+ years of sewing she still makes every suit herself, one at a time, with her thread kept in an old cookie tin.",
  ],
  /**
   * Small things about her, each with a little drawing. `id` picks the
   * drawing and links each fact to its Punjabi in lib/content-pa.ts.
   */
  facts: [
    {
      id: "chai",
      title: "Always a cup of chai",
      body: "She always finds a reason for another cup of chai.",
    },
    {
      id: "cooking",
      title: "Loves to cook",
      body: "All kinds of dishes but Punjabi food is her speciality.",
    },
    {
      id: "dramas",
      title: "Punjabi movies and dramas",
      body: "Her favourite way to unwind at the end of a long day.",
    },
    {
      id: "shopping",
      title: "Loves suit shopping",
      body: "Her house is full so her suits now fill her siblings' houses.",
    },
  ] as {
    id: "chai" | "cooking" | "dramas" | "shopping";
    title: string;
    body: string;
  }[],
  /**
   * The About picture, in /public. Set it to null to leave it off. This one
   * is AI generated, not her: her real photo is kept off the site on
   * purpose, and about.photoNote in lib/dictionary.ts says so under it.
   *
   * A replacement photo should go through scripts/prepare-photo.mjs first,
   * which strips the location data phones hide in photos.
   */
  photo: "/about-portrait.jpg" as string | null,
  photoAlt:
    "An AI generated picture of a tailor in a sewing room, holding an old blue tin full of thread spools.",
};

/**
 * True while a value is still one of the TODO placeholders above.
 *
 * Pages use this to hide half-finished details rather than printing
 * "TODO: city" to a customer — so the site stays presentable while she's
 * still deciding what to put there.
 */
export function isPlaceholder(value: string | null | undefined): boolean {
  return !value || value.startsWith("TODO");
}

export function whatsappUrl(): string | null {
  if (!business.whatsapp) return null;
  return `https://wa.me/${business.whatsapp.replace(/\D/g, "")}`;
}

/** Opens a text to her with a first line written; the photo is added there. */
export function textUrl(message: string): string | null {
  if (!business.phone || !business.acceptsTexts) return null;
  const digits = business.phone.replace(/\D/g, "");
  return `sms:+1${digits}?&body=${encodeURIComponent(message)}`;
}

export function instagramUrl(): string | null {
  if (!business.instagram) return null;
  return `https://www.instagram.com/${business.instagram.replace(/^@/, "")}/`;
}

/* ── Garments ──────────────────────────────────────────────── */

/**
 * Everything she takes on.
 *
 * Punjabi clothes are her main work — women's first, then men's and kids'
 * — so they come first. The order of this list is the order they appear
 * everywhere on the site, with alterations on other clothes last.
 *
 * `measurementGroups` decides which rough-size fields the order form offers —
 * see lib/measurements.ts for what each group contains. They're optional
 * hints for planning fabric, never the numbers she cuts from.
 *
 * `price` is in whole dollars and is the *starting* price. Set it to `null`
 * to show "On request" instead of a number.
 *
 * These starting prices were checked against Surrey tailors' public prices
 * (January 2027). Sohni Stitchery: simple suit or palazzo $45, lined $75,
 * turban sewing $10, patka $5, alterations from $10. Jasbir Tailor: suits
 * from $40, alterations from $15. Patiala, anarkali, sharara, kurti, men's,
 * kids' and parnas are estimates from there, as no local prices were found.
 * Lining is $30 extra; that figure is in lib/dictionary.ts.
 */
export type Garment = {
  slug: string;
  name: string;
  otherNames?: string;
  /**
   * What kind of job this is. The order form asks a different set of
   * questions for each, because they genuinely are different conversations:
   *
   * - `stitching` — made from your fabric, to measurements she takes.
   * - `headwear`  — turbans, patkas and parnas: you bring the cloth, she cuts and
   *                 finishes it. No fabric choice, nothing to measure.
   * - `repair`    — a fix on a garment you already own. Needs a description
   *                 and a photo, not measurements.
   */
  kind: "stitching" | "headwear" | "repair";
  /** Which heading it sits under on the services page. */
  group: GarmentGroup;
  /** Who it's for — shown as small badges on the services page. */
  forWho: ("women" | "men" | "kids" | "everyone")[];
  /** Illustration shown on cards and in the order form's picker. */
  image: string;
  price: number | null;
  turnaroundDays: number;
  /** One short line. */
  summary: string;
  measurementGroups: MeasurementGroupId[];
  popular?: boolean;
};

/** The services page's sections, in the order they're shown. */
export const garmentGroups = ["women", "men", "kids", "headwear", "repairs"] as const;
export type GarmentGroup = (typeof garmentGroups)[number];

export type MeasurementGroupId = "upper" | "sleeve" | "kameez" | "bottom";

export const garments: Garment[] = [
  {
    slug: "salwar-kameez",
    group: "women",
    name: "Women's Punjabi Suit",
    otherNames: "salwar kameez",
    kind: "stitching",
    forWho: ["women"],
    image: "/gallery/green-salwar-kameez.jpg",
    price: 45,
    turnaroundDays: 14,
    summary: "The everyday suit. Any neckline, any sleeve.",
    measurementGroups: ["upper", "sleeve", "kameez", "bottom"],
    popular: true,
  },
  {
    slug: "patiala-suit",
    group: "women",
    name: "Patiala Suit",
    kind: "stitching",
    forWho: ["women"],
    image: "/gallery/patiala-suit.jpg",
    price: 50,
    turnaroundDays: 14,
    summary: "With a full, pleated Patiala salwar.",
    measurementGroups: ["upper", "sleeve", "kameez", "bottom"],
  },
  {
    slug: "anarkali",
    group: "women",
    name: "Anarkali Suit",
    kind: "stitching",
    forWho: ["women"],
    image: "/gallery/anarkali.jpg",
    price: 75,
    turnaroundDays: 21,
    summary: "Fitted on top, flared from the waist.",
    measurementGroups: ["upper", "sleeve", "kameez", "bottom"],
    popular: true,
  },
  {
    slug: "sharara",
    group: "women",
    name: "Sharara Suit",
    kind: "stitching",
    forWho: ["women"],
    image: "/gallery/sharara-suit.jpg",
    price: 60,
    turnaroundDays: 18,
    summary: "A short kameez with a sharara that flares out from the knee.",
    measurementGroups: ["upper", "sleeve", "kameez", "bottom"],
  },
  {
    slug: "palazzo",
    group: "women",
    name: "Palazzo Suit",
    kind: "stitching",
    forWho: ["women"],
    image: "/gallery/palazzo-suit.jpg",
    price: 45,
    turnaroundDays: 14,
    summary: "Straight, wide palazzo pants with a long kameez.",
    measurementGroups: ["upper", "sleeve", "kameez", "bottom"],
  },
  {
    slug: "kurti",
    group: "women",
    name: "Kurti / Kurta",
    kind: "stitching",
    forWho: ["women", "men"],
    image: "/gallery/kurti.jpg",
    price: 30,
    turnaroundDays: 10,
    summary: "Just the top, in any style or length.",
    measurementGroups: ["upper", "sleeve", "kameez"],
  },
  {
    slug: "kurta-pyjama",
    group: "men",
    name: "Men's Kurta Pyjama",
    otherNames: "men's Punjabi suit",
    kind: "stitching",
    forWho: ["men"],
    image: "/gallery/mens-kurta-pyjama.jpg",
    price: 45,
    turnaroundDays: 14,
    summary: "The men's Punjabi suit, made to fit.",
    measurementGroups: ["upper", "sleeve", "kameez", "bottom"],
    popular: true,
  },
  {
    slug: "kids-suits",
    group: "kids",
    name: "Kids' Punjabi Suits",
    kind: "stitching",
    forWho: ["kids"],
    image: "/gallery/kids-punjabi-suit.jpg",
    price: 30,
    turnaroundDays: 10,
    summary: "For boys and girls, any age.",
    measurementGroups: ["upper", "sleeve", "kameez", "bottom"],
    popular: true,
  },
  {
    slug: "turbans",
    group: "headwear",
    name: "Turbans",
    otherNames: "pagg, dastaar",
    kind: "headwear",
    forWho: ["men"],
    image: "/gallery/turban.jpg",
    price: 10,
    turnaroundDays: 3,
    summary: "Cut and finished from cloth you bring.",
    // Nothing to measure — she works from the cloth you bring and the length
    // you ask for, so the order form skips sizing entirely.
    measurementGroups: [],
  },
  {
    slug: "patkas",
    group: "headwear",
    name: "Patkas",
    kind: "headwear",
    forWho: ["kids"],
    image: "/gallery/childrens-patka.jpg",
    price: 5,
    turnaroundDays: 3,
    summary: "Children's patkas with ties, from cloth you bring.",
    measurementGroups: [],
  },
  {
    slug: "parnas",
    group: "headwear",
    name: "Parnas",
    kind: "headwear",
    forWho: ["everyone"],
    image: "/gallery/parnas.jpg",
    price: 10,
    turnaroundDays: 3,
    summary: "Checked cotton parnas, cut and hemmed from cloth you bring.",
    // Like turbans: she works from your cloth, so there's nothing to measure.
    measurementGroups: [],
  },
  {
    slug: "repairs",
    group: "repairs",
    name: "Alterations & Repairs",
    kind: "repair",
    forWho: ["everyone"],
    image: "/gallery/alterations-everyday.jpg",
    price: 15,
    turnaroundDays: 3,
    summary: "Take in, let out, hem or fix any clothes.",
    // Nothing to measure — a repair needs a description and a photo, and the
    // order form asks for exactly that instead.
    measurementGroups: [],
  },
];

export function getGarment(slug: string): Garment | undefined {
  return garments.find((g) => g.slug === slug);
}

/* ── How it works ──────────────────────────────────────────── */

/** Each step's `icon` is a drawing from components/icon.tsx. */
export const steps: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "order",
    title: "Send your order",
    body: "Tell her what you want. Add a photo if you have one.",
  },
  {
    icon: "tag",
    title: "Get a price",
    body: "She'll message you with the price and a date.",
  },
  {
    icon: "tape",
    title: "Get measured",
    body: "Bring your fabric. She measures you in person in South Vancouver.",
  },
  {
    icon: "hanger",
    title: "Collect it",
    body: "Small fixes after you try it on are free.",
  },
];

/* ── Fabric & options ──────────────────────────────────────── */

/** Offered on the order form so she knows what she's stitching. */
export const fabricSources = [
  {
    value: "customer",
    label: "I'll bring my own fabric",
    hint: "Most people do.",
  },
  {
    value: "tailor",
    label: "Please get the fabric for me",
    hint: "The cost is added to your price.",
  },
  {
    value: "unsure",
    label: "Not sure yet",
    hint: "You can decide later.",
  },
  {
    // Never shown as a choice; the order form sets it for repair jobs so the
    // admin page has something sensible to label rather than a blank.
    value: "na",
    label: "Not applicable — repair job",
    hint: "",
  },
];

/*
 * The dropdown options below are also the values saved with an order, so
 * they stay in English whichever language the customer used — the admin
 * page reads the same either way. Their Punjabi labels are in
 * lib/content-pa.ts.
 */

export const necklines = [
  "Round",
  "V-neck",
  "Boat neck",
  "Square",
  "Collar / band",
  "Sweetheart",
  "Keyhole",
  "Same as my sample suit",
  "Not sure — please advise",
];

export const sleeveStyles = [
  "Sleeveless",
  "Cap sleeve",
  "Short sleeve",
  "Elbow length",
  "Three-quarter",
  "Full length",
  "Bell sleeve",
  "Same as my sample suit",
  "Not sure — please advise",
];

export const occasions = [
  "Everyday wear",
  "Work",
  "Party / function",
  "Wedding — guest",
  "Wedding — bride or family",
  "Festival",
  "Other",
];

/* ── Order statuses ────────────────────────────────────────── */

/**
 * The lifecycle of an order in the admin page. `customerLabel` is what the
 * customer sees when they look their order up on the status page.
 */
export const orderStatuses = [
  {
    value: "new",
    label: "New request",
    customerLabel: "Received, waiting to be confirmed",
    tone: "pending",
  },
  {
    value: "quoted",
    label: "Quoted",
    customerLabel: "Price sent, check your messages",
    tone: "pending",
  },
  {
    value: "confirmed",
    label: "Confirmed",
    customerLabel: "Confirmed, waiting for your fabric",
    tone: "confirmed",
  },
  {
    value: "stitching",
    label: "Stitching",
    customerLabel: "Being stitched",
    tone: "confirmed",
  },
  {
    value: "ready",
    label: "Ready for collection",
    customerLabel: "Ready to collect",
    tone: "confirmed",
  },
  {
    value: "collected",
    label: "Collected",
    customerLabel: "Collected, thank you!",
    tone: "done",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    customerLabel: "Cancelled",
    tone: "cancelled",
  },
] as const;

export type OrderStatus = (typeof orderStatuses)[number]["value"];

export const statusValues = orderStatuses.map((s) => s.value) as OrderStatus[];

export function getStatus(value: string) {
  return orderStatuses.find((s) => s.value === value) ?? orderStatuses[0];
}

/* ── Policies ──────────────────────────────────────────────── */

/**
 * A policy whose body starts with "TODO" is hidden from customers. Each
 * `icon` is a drawing from components/icon.tsx.
 */
export const policies: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "tag",
    title: "Price first",
    body: "You'll know the price before any work starts.",
  },
  {
    icon: "tape",
    title: "She measures you",
    body: "Sizes on the order form are only a rough guide.",
  },
  {
    icon: "needle",
    title: "Free small fixes",
    body: "Small changes after your first try-on are free.",
  },
  {
    icon: "cash",
    title: "Payment",
    body: "E-transfer or cash only.",
  },
];

/* ── Gallery ───────────────────────────────────────────────── */

/**
 * Gallery images.
 *
 * Drop photos into /public/gallery/ and list them here.
 * TODO: replace these placeholders with photos of her real work.
 */
export type GalleryItem = {
  src: string;
  alt: string;
  caption: string;
  garment?: string;
};

/**
 * True while the gallery is still drawn stand-ins rather than photographs of
 * her actual work.
 *
 * The gallery page says which it is, out loud. Showing illustrations under a
 * heading like "pieces she's finished for customers" would be claiming work
 * that hasn't been photographed — set this to false the moment real photos go
 * in, and the wording switches back.
 */
export const galleryIsIllustrated = true;

export const gallery: GalleryItem[] = [
  {
    src: "/gallery/green-salwar-kameez.jpg",
    alt: "A green salwar kameez with gold embroidery and a matching dupatta, on a dress form in a sewing room",
    caption: "Salwar kameez",
    garment: "salwar-kameez",
  },
  {
    src: "/gallery/patiala-suit.jpg",
    alt: "A blue Patiala suit with gold embroidery, a pleated Patiala salwar and a sheer dupatta, on a dress form in a sewing room",
    caption: "Patiala suit",
    garment: "patiala-suit",
  },
  {
    src: "/gallery/anarkali.jpg",
    alt: "A floor-length plum and green Anarkali with gold embroidery and a sheer dupatta, on a dress form in a sewing room",
    caption: "Anarkali",
    garment: "anarkali",
  },
  {
    src: "/gallery/mens-kurta-pyjama.jpg",
    alt: "A men's kurta with a band collar on a dress form, its pyjama on a hanger beside it, in a sewing room",
    caption: "Men's kurta pyjama",
    garment: "kurta-pyjama",
  },
  {
    src: "/gallery/kids-punjabi-suit.jpg",
    alt: "A girl\'s Punjabi suit with a dupatta and a boy\'s kurta pyjama with a waistcoat, on small dress forms in a sewing room",
    caption: "Kids\' suits",
    garment: "kids-suits",
  },
  {
    src: "/gallery/sharara-suit.jpg",
    alt: "A sharara suit with gold embroidery, flared gathered sharara and a sheer dupatta, on a dress form in a sewing room",
    caption: "Sharara suit",
    garment: "sharara",
  },
  {
    src: "/gallery/kurti.jpg",
    alt: "An embroidered kurti with pintucks on a dress form in a sewing room",
    caption: "Kurti",
    garment: "kurti",
  },
  {
    src: "/gallery/palazzo-suit.jpg",
    alt: "A palazzo suit with a long embroidered kameez, wide palazzo pants and a sheer dupatta, on a dress form in a sewing room",
    caption: "Palazzo suit",
    garment: "palazzo",
  },
  {
    src: "/gallery/childrens-patka.jpg",
    alt: "A children\'s cotton patka with ties, laid flat on a sewing table beside folded patkas, scissors and a tape measure",
    caption: "Children's patkas",
    garment: "patkas",
  },
  {
    src: "/gallery/turban.jpg",
    alt: "A tied maroon turban on a sewing table beside folded turban cloth in many colours",
    caption: "Turbans",
    garment: "turbans",
  },
  {
    src: "/gallery/parnas.jpg",
    alt: "Folded checked cotton parnas in blue, red, green and yellow on a sewing table",
    caption: "Parnas",
    garment: "parnas",
  },
  {
    src: "/gallery/alterations-everyday.jpg",
    alt: "A sewing room with jeans being hemmed, trousers, shirts, a coat and a blazer waiting for alterations",
    caption: "Jeans, coats and everyday clothes",
    garment: "repairs",
  },
  {
    src: "/gallery/alterations.jpg",
    alt: "A red suit pinned for alteration on a sewing table, beside a sewing machine, tape measure and scissors",
    caption: "Alterations & repairs",
    garment: "repairs",
  },
];

/* ── Examples ──────────────────────────────────────────────── */

/**
 * Made-up examples, shown on the Gallery page, of how a job goes from what
 * someone asks for to the finished result. They're labelled as examples on
 * the page — not customer reviews — so keep them general.
 */
export const examples = [
  {
    id: "hem",
    image: "/gallery/alterations-everyday.jpg",
    title: "Pants too long",
    asked: "New pants that are too long.",
    steps: [
      "She measures your leg.",
      "She marks the right length.",
      "She hems the pants.",
    ],
    result: "Pants that sit just right.",
  },
  {
    id: "resize",
    image: "/gallery/alterations-everyday.jpg",
    title: "Pants don't fit any more",
    asked: "You lost or gained weight, and your pants are too loose or too tight.",
    steps: [
      "You try them on and she pins them.",
      "She takes them in or lets them out.",
      "You try them again to check.",
    ],
    result: "The same pants, fitting again.",
  },
  {
    id: "suit",
    image: "/gallery/green-salwar-kameez.jpg",
    title: "A suit from a photo",
    asked: "A Punjabi suit like one in a photo.",
    steps: [
      "You send the photo and bring your fabric.",
      "She measures you in person.",
      "She cuts and stitches the suit.",
      "You try it on, and she fixes any small things.",
    ],
    result: "The suit you wanted, made to fit you.",
  },
];

/* ── FAQ ───────────────────────────────────────────────────── */

export const faqs = [
  {
    q: "How much fabric do I need?",
    a: "About 5 metres for a salwar kameez. Around 7 metres for an Anarkali or sharara.",
  },
  {
    q: "Do I need to measure myself?",
    a: "No. She measures you in person.",
  },
  {
    q: "What if I can't come in?",
    a: "Send a suit that fits you well and she'll copy it.",
  },
  {
    q: "How long does it take?",
    a: "About two weeks for a suit. Book early in wedding season.",
  },
  {
    q: "Do you only do Punjabi clothes?",
    a: "Punjabi clothes are her main work but she can alter and tailor other clothes too.",
  },
  {
    q: "How do turbans and patkas work?",
    a: "Bring the cloth. She cuts it to length and finishes the edges.",
  },
];
