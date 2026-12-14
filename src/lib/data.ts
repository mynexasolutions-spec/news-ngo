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
  { label: "About Us", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Support Us", href: "/support-us" },
  { label: "Career", href: "/careers" },
  { label: "Contact Us", href: "/contact" },
];

/** Footer "Quick Links": the menu plus pages that are not in the top menu. */
export const footerLinks = [
  ...navLinks,
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Policy & Compliance", href: "/compliance" },
];

/** Extra addresses, shown on the Support Us cards and in the footer. The main one is in Admin → Settings. */
export const NGO_PARTNER_EMAIL = "news.ngo085@gmail.com";
export const VOLUNTEER_EMAIL = "news.ngo90@gmail.com";

export const FACEBOOK_URL =
  "https://www.facebook.com/pages/category/Charity-Organization/Nice-Education-Welfare-Society-1359289644121562/";

export const INSTAGRAM_URL = "https://www.instagram.com/news.ngo_";

export type ComplianceKind = "certificate" | "policy";

/** A certificate (with an image) or a written policy on the Policy & Compliance page. */
export type ComplianceDoc = {
  id: number;
  kind: ComplianceKind;
  title: string;
  details: string;
  photo: Photo | null;
};

/** Gallery categories are managed in the admin (Gallery → Categories); this is just a name. */
export type GalleryCategory = string;

export type GalleryItem = {
  id: number;
  src: Photo;
  alt: string;
  cat: GalleryCategory;
  featured: boolean;
};

export const PROGRAM_ACCENTS = ["blue", "orange", "green", "rose", "emerald"] as const;

export type Program = {
  /** URL segment: /programs/<slug> */
  slug: string;
  /** Name of a program-icons.ts icon */
  icon: string;
  /** Hidden programmes are not shown on the website. */
  published: boolean;
  /** Gallery category whose photos also appear on the programme page, if any. */
  galleryCat: GalleryCategory | null;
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
