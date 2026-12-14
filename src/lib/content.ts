import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./server/db";
import type { ComplianceDoc, GalleryItem, Partner, Photo, Program, ProgramLink, SiteSettings } from "./data";
import { SLOT_KEYS, type SitePhoto, type SitePhotos } from "./site-photos";
import { mergeLanding, type LandingContent } from "./landing";
import type { Career } from "./careers";
import type { Blog } from "./blogs";

// Website content, cached until the admin changes it. Each admin save calls updateTag() with the
// matching tag below, so the public pages show the change on the next request.
export const CONTENT_TAGS = {
  settings: "settings",
  programs: "programs",
  gallery: "gallery",
  sitePhotos: "site-photos",
  partners: "partners",
  landing: "landing",
  careers: "careers",
  blogs: "blogs",
  compliance: "compliance",
} as const;

function fail(what: string, message: string): never {
  throw new Error(`Could not load ${what}: ${message}`);
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.settings);
  const { data, error } = await db().from("settings").select("data").eq("id", 1).maybeSingle();
  if (error) fail("settings", error.message);
  if (!data) fail("settings", "the settings row is missing. Run `npm run seed:content` once.");
  // Settings saved before these two fields existed fall back to the launch wording.
  return {
    ...data.data,
    impact: { ...DEFAULT_IMPACT, ...data.data.impact },
  } as SiteSettings;
}

const DEFAULT_IMPACT = {
  yearsLabel: "10+",
  officesNote: "Delhi, Faridabad (Haryana) & Aligarh (U.P.)",
};

type ProgramRow = {
  slug: string;
  icon: string;
  published: boolean;
  title: string;
  short: string;
  tagline: string;
  accent: Program["accent"];
  gallery_cat: string | null;
  cover: Photo;
  images: Photo[];
  paragraphs: string[];
  list_title: string;
  list: string[];
};

export const toProgram = (r: ProgramRow): Program => ({
  slug: r.slug,
  icon: r.icon,
  published: r.published,
  galleryCat: r.gallery_cat,
  title: r.title,
  short: r.short,
  tagline: r.tagline,
  accent: r.accent,
  cover: r.cover,
  images: r.images ?? [],
  paragraphs: r.paragraphs ?? [],
  listTitle: r.list_title,
  list: r.list ?? [],
});

/** Every programme, hidden ones included. For the admin. */
export async function getAllPrograms(): Promise<Program[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.programs);
  const { data, error } = await db().from("programs").select("*").order("sort_order").order("slug");
  if (error) fail("programs", error.message);
  return (data as ProgramRow[]).map(toProgram);
}

/** The programmes visitors see: hidden ones left out. */
export async function getPrograms(): Promise<Program[]> {
  return (await getAllPrograms()).filter((p) => p.published);
}

export async function getProgramLinks(): Promise<ProgramLink[]> {
  return (await getPrograms()).map(({ slug, title, short, cover }) => ({ slug, title, short, cover }));
}

export async function getGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.gallery);
  const { data, error } = await db()
    .from("gallery")
    .select("id, photo, caption, category, featured")
    .order("sort_order")
    .order("id");
  if (error) fail("gallery", error.message);
  return (data ?? []).map((r) => ({ id: r.id, src: r.photo, alt: r.caption, cat: r.category, featured: r.featured }));
}

/** Gallery category names, in the order set in the admin. Categories only used by photos are included too. */
export async function getGalleryCategories(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.gallery);
  const [cats, used] = await Promise.all([
    db().from("gallery_categories").select("name").order("sort_order").order("id"),
    db().from("gallery").select("category"),
  ]);
  if (cats.error) fail("gallery categories", cats.error.message);
  if (used.error) fail("gallery categories", used.error.message);
  const names = (cats.data ?? []).map((r) => r.name as string);
  for (const r of used.data ?? []) if (!names.includes(r.category)) names.push(r.category);
  return names;
}

/** Shown if a slot has no photo yet, so a page never breaks. */
const PLACEHOLDER: SitePhoto = {
  src: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "",
  blurDataURL: "data:image/gif;base64,R0lGODlhAQABAIAAAMvV4wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==",
};

export async function getSitePhotos(): Promise<SitePhotos> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.sitePhotos);
  const { data, error } = await db().from("site_photos").select("slot, photo");
  if (error) fail("site photos", error.message);
  const bySlot = new Map((data ?? []).map((r) => [r.slot, r.photo as SitePhoto]));
  return Object.fromEntries(SLOT_KEYS.map((k) => [k, bySlot.get(k) ?? PLACEHOLDER])) as SitePhotos;
}

export async function getPartners(): Promise<Partner[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.partners);
  const { data, error } = await db().from("partners").select("id, name, logo").order("sort_order").order("id");
  if (error) fail("partners", error.message);
  return (data ?? []).map((r) => ({ id: r.id, name: r.name, logo: r.logo }));
}

export async function getComplianceDocs(): Promise<ComplianceDoc[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.compliance);
  const { data, error } = await db()
    .from("compliance_docs")
    .select("id, kind, title, details, photo")
    .order("sort_order")
    .order("id");
  if (error) fail("compliance documents", error.message);
  return (data ?? []) as ComplianceDoc[];
}

/** Every career opening, hidden ones included, newest first. For the admin. */
export async function getAllCareers(): Promise<Career[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.careers);
  const { data, error } = await db()
    .from("careers")
    .select("id, kind, title, location, commitment, description, published")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
  if (error) fail("careers", error.message);
  return (data ?? []) as Career[];
}

/** The openings visitors see on /careers. */
export async function getCareers(): Promise<Career[]> {
  return (await getAllCareers()).filter((c) => c.published);
}

/** Every blog post, drafts included, newest first. For the admin. */
export async function getAllBlogs(): Promise<Blog[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.blogs);
  const { data, error } = await db()
    .from("blogs")
    .select("id, slug, title, summary, cover, body, images, published, published_on")
    .order("published_on", { ascending: false })
    .order("id", { ascending: false });
  if (error) fail("blogs", error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    cover: r.cover as Photo,
    body: r.body,
    images: (r.images as Photo[]) ?? [],
    published: r.published,
    publishedOn: r.published_on,
  }));
}

/** The posts visitors see on /blog. */
export async function getBlogs(): Promise<Blog[]> {
  return (await getAllBlogs()).filter((b) => b.published);
}

/** Numbers shown in the impact section, counted from the content so they stay true. */
export async function getStats() {
  "use cache";
  cacheLife("days");
  // Counted from settings, programmes and partners: refresh whenever any of them is edited.
  cacheTag(CONTENT_TAGS.settings, CONTENT_TAGS.programs, CONTENT_TAGS.partners);
  const [settings, programs, partners] = await Promise.all([getSettings(), getPrograms(), getPartners()]);
  return {
    yearsLabel: settings.impact.yearsLabel,
    officesNote: settings.impact.officesNote,
    founded: settings.org.founded,
    programs: programs.length,
    offices: settings.offices.length,
    partners: partners.length,
  };
}

/** Landing page texts: what the admin saved, with the original wording as fallback. */
export async function getLanding(): Promise<LandingContent> {
  "use cache";
  cacheLife("days");
  cacheTag(CONTENT_TAGS.landing);
  const { data, error } = await db().from("landing_content").select("data").eq("id", 1).maybeSingle();
  if (error) fail("landing page texts", error.message);
  return mergeLanding(data?.data);
}

/** Current year for the footer's copyright line (cached, so it flips on its own each January). */
export async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
