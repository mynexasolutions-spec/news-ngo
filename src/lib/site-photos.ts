import type { Photo } from "./data";

/**
 * Fixed photo places on the website. The admin can swap the photo in each slot.
 * `alt` is the description read out by screen readers; decorative backgrounds have none.
 */
export const SITE_PHOTO_SLOTS = {
  hero: { label: "Home · top banner", where: "Large photo at the top of the home page", alt: true },
  about_main: { label: "About · main photo", where: "About section on the Home and About pages", alt: true },
  about_inset: { label: "About · small photo", where: "Small photo over the corner of the main About photo", alt: true },
  change_main: { label: "Why it matters · main photo", where: "“Creating Real Change” section on the home page", alt: true },
  change_1: { label: "Why it matters · small photo 1", where: "Row of three small photos in “Creating Real Change”", alt: false },
  change_2: { label: "Why it matters · small photo 2", where: "Row of three small photos in “Creating Real Change”", alt: false },
  change_3: { label: "Why it matters · small photo 3", where: "Row of three small photos in “Creating Real Change”", alt: false },
  certificate: { label: "Award certificate", where: "“Award & Recognition” section on the home page", alt: true },
  impact_bg: { label: "Our Impact · background", where: "Faded background of the impact numbers on the About page", alt: false },
  donate_cta: { label: "“Be a Part of Positive Change” · background", where: "Donate banner near the bottom of most pages", alt: false },
  donate_photo: { label: "Donate page · photo card", where: "Photo card in “What your support makes possible”", alt: true },
  banner_about: { label: "Page banner · About", where: "Top banner of the About page", alt: false },
  banner_programs: { label: "Page banner · Programs", where: "Top banner of the Programs page", alt: false },
  banner_gallery: { label: "Page banner · Gallery", where: "Top banner of the Gallery page", alt: false },
  banner_contact: { label: "Page banner · Contact", where: "Top banner of the Contact page", alt: false },
  banner_donate: { label: "Page banner · Donate", where: "Top banner of the Donate page", alt: false },
} as const;

export type SlotKey = keyof typeof SITE_PHOTO_SLOTS;
export const SLOT_KEYS = Object.keys(SITE_PHOTO_SLOTS) as SlotKey[];

export type SitePhoto = Photo & { alt?: string };
export type SitePhotos = Record<SlotKey, SitePhoto>;
