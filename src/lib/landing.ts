// Editable text of the landing page: the defaults (the wording the site launched with), the
// field definitions the admin editor is built from, and validation. No server-only imports, so
// the editor (browser) and the server actions use the same rules.

export type Heading = { eyebrow: string; title: string; highlight: string; subtitle: string };

export type LandingContent = {
  hero: {
    title: string;
    highlight: string;
    text: string;
    donateLabel: string;
    programsLabel: string;
    badges: { top: string; bottom: string }[];
  };
  about: {
    eyebrow: string;
    yearsCaption: string;
    p1: string;
    p2: string;
    founderButton: string;
    founderMessage: string;
    visionTitle: string;
    visionText: string;
    missionTitle: string;
    missionText: string;
  };
  programs: Heading;
  change: {
    eyebrow: string;
    title: string;
    highlight: string;
    text: string;
    points: string[];
    cardTitle: string;
    cardText: string;
  };
  award: { eyebrow: string; title: string; highlight: string; text: string; tags: string[] };
  gallery: Heading & { button: string };
  partners: Heading;
  contact: Heading;
  donate: { title: string; highlight: string; text: string };
  footer: { text: string; badges: string[] };
};

export type SectionKey = keyof LandingContent;

export const DEFAULT_LANDING: LandingContent = {
  hero: {
    title: "Education & Skills for a",
    highlight: "Better Tomorrow",
    text: "Empowering underprivileged youth, women and communities across Delhi NCR through education, skill training, healthcare and social development.",
    donateLabel: "Donate Now",
    programsLabel: "Our Programs",
    badges: [
      { top: "Established", bottom: "in 2015" },
      { top: "12A", bottom: "Registered" },
      { top: "80G", bottom: "Certified" },
      { top: "NGO Darpan", bottom: "Registered" },
      { top: "CSR-1", bottom: "Certified" },
    ],
  },
  about: {
    eyebrow: "About NEWS NGO",
    yearsCaption: "Years of service",
    p1: "NEWS is a Delhi-based registered non-governmental organisation, established in 2015, creating lasting social impact through education, skill development, healthcare, women empowerment and community development.",
    p2: "We specialise in skill development and livelihood programmes that help youth gain industry-relevant skills and find meaningful work. With a strong grassroots presence in Delhi NCR, we work with government bodies, companies, educational institutions and development partners so that people from economically weaker sections get a fair chance to learn, grow and build a dignified future.",
    founderButton: "Founder's message",
    founderMessage:
      "When we started NEWS in 2015, our belief was simple: every person deserves the chance to learn, grow and build a dignified future. Education and skills can change the course of a young person's life, and of the whole family with them.\n\nI am grateful to our volunteers, partners and donors who walk with us. I invite you to join us, so that no one is left behind for want of an opportunity.",
    visionTitle: "Our Vision",
    visionText:
      "To secure education for all by ensuring access to quality, affordable education, with special emphasis on skill development for youth.",
    missionTitle: "Our Mission",
    missionText: "To provide quality, free education and vocational training to underprivileged children and youth.",
  },
  programs: {
    eyebrow: "What we do",
    title: "Our",
    highlight: "Programs",
    subtitle:
      "Five focused programmes that reach children, youth, women and whole communities across Delhi NCR and beyond.",
  },
  change: {
    eyebrow: "Why it matters",
    title: "Creating",
    highlight: "Real Change",
    text: "From classrooms to communities, we believe every person deserves the chance to learn, grow and build a dignified future. Our work bridges the gap between education and employment.",
    points: [
      "Youth skill development & job placement support",
      "Women self-reliance through vocational training",
      "Stronger learning foundations for young children",
      "Healthier, greener communities",
    ],
    cardTitle: "Classes 1 to 5",
    cardText: "Remedial learning support",
  },
  award: {
    eyebrow: "Award & Recognition",
    title: "Recognised for promoting the",
    highlight: "Skill India Mission",
    text: "On 9 July 2019, IL&FS Institute of Skills (IIS), Delhi presented Nice Education Welfare Society with a Certificate of Association for promoting the Skill India Mission through its community engagement activities.",
    tags: ["IL&FS Institute of Skills", "NSDC · Skill India", "09 July 2019"],
  },
  gallery: {
    eyebrow: "Moments from the field",
    title: "Photo",
    highlight: "Gallery",
    subtitle: "Classrooms, training labs, health camps and plantation drives: a look at our work on the ground.",
    button: "View Full Gallery",
  },
  partners: {
    eyebrow: "Working together",
    title: "Our Partner",
    highlight: "Organizations",
    subtitle: "We collaborate with skilling agencies, corporates and development partners to scale our impact.",
  },
  contact: {
    eyebrow: "Reach out",
    title: "Contact",
    highlight: "Us",
    subtitle: "Want to volunteer, partner with us, enrol in a course or support our work? We'd love to hear from you.",
  },
  donate: {
    title: "Be a Part of",
    highlight: "Positive Change",
    text: "Your support funds free education, skill training, hygiene kits and green drives for families who need them most. Donations are eligible for tax exemption under Section 80G of the Income Tax Act.",
  },
  footer: {
    text: "A Delhi-based registered NGO working since 2015 for education, skill development, women empowerment, health and the environment.",
    badges: ["12A", "80G", "NGO Darpan", "CSR-1"],
  },
};

// ───────────────────────── Field definitions (drive the editor and validation) ─────────────────────────

export type FieldDef =
  | { kind: "text"; key: string; label: string; max: number; optional?: boolean; hint?: string }
  | { kind: "textarea"; key: string; label: string; max: number; rows?: number; hint?: string }
  | {
      kind: "list";
      key: string;
      label: string;
      /** Max characters per item. */
      max: number;
      minItems: number;
      maxItems: number;
      hint?: string;
      addLabel?: string;
    }
  | {
      kind: "pairs";
      key: string;
      label: string;
      /** Exactly this many rows (each has an icon on the page, so rows can't be added or removed). */
      count: number;
      max: number;
      labels: [string, string];
      hint?: string;
    };

export type SectionDef = {
  key: SectionKey;
  title: string;
  /** Where it appears, shown under the title in the editor. */
  where: string;
  fields: FieldDef[];
};

const heading = (subtitleMax = 220): FieldDef[] => [
  { kind: "text", key: "eyebrow", label: "Small label above the heading", max: 40 },
  { kind: "text", key: "title", label: "Heading", max: 60 },
  { kind: "text", key: "highlight", label: "Highlighted part of the heading", max: 40, hint: "Shown in orange after the heading." },
  { kind: "textarea", key: "subtitle", label: "Text under the heading", max: subtitleMax, rows: 3 },
];

export const SECTIONS: SectionDef[] = [
  {
    key: "hero",
    title: "Hero",
    where: "Top of the home page",
    fields: [
      { kind: "text", key: "title", label: "Heading", max: 60 },
      { kind: "text", key: "highlight", label: "Highlighted part of the heading", max: 40, hint: "Shown in orange after the heading." },
      { kind: "textarea", key: "text", label: "Paragraph", max: 260, rows: 3 },
      { kind: "text", key: "donateLabel", label: "Orange button", max: 24 },
      { kind: "text", key: "programsLabel", label: "White button", max: 24 },
      {
        kind: "pairs",
        key: "badges",
        label: "Credential strip",
        count: 5,
        max: 24,
        labels: ["Top line", "Bottom line"],
        hint: "The five boxes under the hero photo. Each box has its own icon.",
      },
    ],
  },
  {
    key: "about",
    title: "About",
    where: "Home page and About page",
    fields: [
      { kind: "text", key: "eyebrow", label: "Small label above the heading", max: 40 },
      { kind: "text", key: "yearsCaption", label: "Caption under the years number", max: 30 },
      { kind: "textarea", key: "p1", label: "First paragraph", max: 500, rows: 4 },
      { kind: "textarea", key: "p2", label: "Second paragraph", max: 800, rows: 6 },
      { kind: "text", key: "founderButton", label: "Button next to the founder's name", max: 24 },
      { kind: "textarea", key: "founderMessage", label: "Founder's message (opens under the name)", max: 800, rows: 7 },
      { kind: "text", key: "visionTitle", label: "Vision heading", max: 30 },
      { kind: "textarea", key: "visionText", label: "Vision text", max: 300, rows: 3 },
      { kind: "text", key: "missionTitle", label: "Mission heading", max: 30 },
      { kind: "textarea", key: "missionText", label: "Mission text", max: 300, rows: 3 },
    ],
  },
  { key: "programs", title: "Programs heading", where: "Heading above the programme cards", fields: heading() },
  {
    key: "change",
    title: "Creating Real Change",
    where: "Home page, photo with bullet points",
    fields: [
      { kind: "text", key: "eyebrow", label: "Small label above the heading", max: 40 },
      { kind: "text", key: "title", label: "Heading", max: 30 },
      { kind: "text", key: "highlight", label: "Highlighted part of the heading", max: 30, hint: "Shown in orange on the next line." },
      { kind: "textarea", key: "text", label: "Paragraph", max: 320, rows: 4 },
      { kind: "list", key: "points", label: "Bullet points", max: 90, minItems: 1, maxItems: 6, addLabel: "Add point" },
      { kind: "text", key: "cardTitle", label: "Small card: title", max: 30 },
      { kind: "text", key: "cardText", label: "Small card: text", max: 40 },
    ],
  },
  {
    key: "award",
    title: "Award & Recognition",
    where: "Home page, dark section with the certificate",
    fields: [
      { kind: "text", key: "eyebrow", label: "Small label above the heading", max: 40 },
      { kind: "text", key: "title", label: "Heading", max: 60 },
      { kind: "text", key: "highlight", label: "Highlighted part of the heading", max: 40 },
      { kind: "textarea", key: "text", label: "Paragraph", max: 400, rows: 4 },
      {
        kind: "list",
        key: "tags",
        label: "Tags",
        max: 40,
        minItems: 1,
        maxItems: 4,
        hint: "The last tag is shown in orange.",
        addLabel: "Add tag",
      },
    ],
  },
  {
    key: "gallery",
    title: "Photo Gallery heading",
    where: "Home page, above the photo grid",
    fields: [...heading(), { kind: "text", key: "button", label: "Button below the photos", max: 30 }],
  },
  { key: "partners", title: "Partners heading", where: "Home page, above the logo strip", fields: heading() },
  { key: "contact", title: "Contact heading", where: "Home page and Contact page", fields: heading() },
  {
    key: "donate",
    title: "Donate banner",
    where: "Near the bottom of most pages",
    fields: [
      { kind: "text", key: "title", label: "Heading", max: 40 },
      { kind: "text", key: "highlight", label: "Highlighted part of the heading", max: 40 },
      { kind: "textarea", key: "text", label: "Paragraph", max: 320, rows: 4 },
    ],
  },
  {
    key: "footer",
    title: "Footer",
    where: "Bottom of every page",
    fields: [
      { kind: "textarea", key: "text", label: "Description under the logo", max: 220, rows: 3 },
      { kind: "list", key: "badges", label: "Badges", max: 20, minItems: 0, maxItems: 6, addLabel: "Add badge" },
    ],
  },
];

// ───────────────────────── Cleaning and validation ─────────────────────────

const isString = (v: unknown): v is string => typeof v === "string";

/** A valid value for the field, or `undefined` if `raw` doesn't fit the definition. */
function cleanField(f: FieldDef, raw: unknown): unknown {
  if (f.kind === "text" || f.kind === "textarea") {
    if (!isString(raw)) return undefined;
    const v = raw.trim();
    if (v.length > f.max) return undefined;
    if (!v && !(f.kind === "text" && f.optional)) return undefined;
    return v;
  }
  if (f.kind === "list") {
    if (!Array.isArray(raw)) return undefined;
    const items = raw.map((x) => (isString(x) ? x.trim() : null));
    if (items.some((x) => x === null || !x || x.length > f.max)) return undefined;
    if (items.length < f.minItems || items.length > f.maxItems) return undefined;
    return items;
  }
  if (!Array.isArray(raw) || raw.length !== f.count) return undefined;
  const rows = raw.map((r) => {
    const o = r as { top?: unknown; bottom?: unknown } | null;
    if (!o || !isString(o.top) || !isString(o.bottom)) return null;
    const top = o.top.trim();
    const bottom = o.bottom.trim();
    return top && bottom && top.length <= f.max && bottom.length <= f.max ? { top, bottom } : null;
  });
  return rows.some((r) => r === null) ? undefined : rows;
}

/** Checks one section from the editor; the error names the first field that doesn't fit. */
export function validateSection(
  def: SectionDef,
  raw: unknown,
): { ok: true; data: Record<string, unknown> } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "Nothing to save." };
  const input = raw as Record<string, unknown>;
  const data: Record<string, unknown> = {};
  for (const f of def.fields) {
    const v = cleanField(f, input[f.key]);
    if (v === undefined) {
      const limit =
        f.kind === "pairs"
          ? `both lines filled, up to ${f.max} characters each`
          : f.kind === "list"
            ? `${f.minItems ? `${f.minItems} to ` : "up to "}${f.maxItems} items, each up to ${f.max} characters`
            : `filled in, up to ${f.max} characters`;
      return { ok: false, error: `“${f.label}” must be ${limit}.` };
    }
    data[f.key] = v;
  }
  return { ok: true, data };
}

/**
 * The landing content to show: what the admin saved, with the original wording for anything
 * missing or invalid, so a half-saved or older row can never leave a hole in the page.
 */
export function mergeLanding(saved: unknown): LandingContent {
  const out = structuredClone(DEFAULT_LANDING) as Record<string, Record<string, unknown>>;
  if (saved && typeof saved === "object") {
    for (const def of SECTIONS) {
      const section = (saved as Record<string, unknown>)[def.key];
      if (!section || typeof section !== "object") continue;
      for (const f of def.fields) {
        const v = cleanField(f, (section as Record<string, unknown>)[f.key]);
        if (v !== undefined) out[def.key][f.key] = v;
      }
    }
  }
  return out as unknown as LandingContent;
}
