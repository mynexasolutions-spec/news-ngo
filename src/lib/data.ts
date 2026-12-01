// Shapes of the website content and the constants that stay in code.
// The content itself (programmes, gallery, partners, photos, organisation details) lives in
// Supabase and is edited from /admin; read it on the server with the getters in lib/content.ts.

/** An ImageKit photo, shaped like a static image import so next/image can take it as `src`. */
export type Photo = {
  fileId?: string;
  src: string;
  width: number;
  height: number;
  blurDataURL?: string;
  blurWidth?: number;
  blurHeight?: number;
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Programs", href: "/programs" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const GALLERY_CATEGORIES = ["Skills", "Women", "Education", "Health", "Environment", "Events"] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export type GalleryItem = {
  id: number;
  src: Photo;
  alt: string;
  cat: GalleryCategory;
  featured: boolean;
};

export type ProgramKey = "skills" | "women" | "remedial" | "health" | "env";
export const PROGRAM_ACCENTS = ["blue", "orange", "green", "rose", "emerald"] as const;

export type Program = {
  key: ProgramKey;
  /** URL segment: /programs/<slug> */
  slug: string;
  /** Matching category in the photo gallery */
  galleryCat: GalleryCategory;
  title: string;
  short: string;
  tagline: string;
  accent: (typeof PROGRAM_ACCENTS)[number];
  cover: Photo;
  images: Photo[];
  paragraphs: string[];
  listTitle: string;
  list: string[];
};

/** Just what the header and footer menus need. */
export type ProgramLink = Pick<Program, "slug" | "title" | "short" | "cover">;

export type Partner = { id: number; name: string; logo: Photo };

export type Office = { label: string; city: string; address: string };
export type Registration = { title: string; sub: string; value: string };

export type SiteSettings = {
  org: {
    name: string;
    short: string;
    founded: number;
    email: string;
    phones: string[];
    chief: { name: string; designation: string };
  };
  /** Digits only, with country code, e.g. 919136516574 */
  whatsappNumber: string;
  /** Short texts in the impact numbers and "years" labels, edited in Settings. */
  impact: { yearsLabel: string; officesNote: string };
  offices: Office[];
  registrations: Registration[];
};

export const programHref = (p: Pick<Program, "slug">) => `/programs/${p.slug}`;

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;
