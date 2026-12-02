import type { Metadata } from "next";
import type { Photo } from "./data";

/**
 * Public URL of the live site, used for canonical URLs, the sitemap and link previews
 * (WhatsApp, Facebook, LinkedIn… need absolute image URLs). Set NEXT_PUBLIC_SITE_URL to
 * override it, e.g. http://localhost:3000 while developing.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.newsngo.org").replace(/\/+$/, "");

export const siteName = "NEWS NGO – Nice Education Welfare Society";

/** An absolute URL on this site for a path (already-absolute URLs are returned as they are). */
export const absoluteUrl = (path: string) => new URL(path, `${siteUrl}/`).href;

/** Logo card shown when a link is shared (public/og-image.png, 1200×630). */
const shareImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "NEWS NGO – Nice Education Welfare Society: Education & Skills for a Better Tomorrow",
};

type PageMetaOptions = {
  /** Shown in link previews instead of the logo card, e.g. a blog post's cover photo. */
  image?: Photo & { alt: string };
  /** "article" for blog posts, so previews and search engines treat them as posts. */
  type?: "website" | "article";
  publishedTime?: string;
};

/** Title + description for a page, repeated into Open Graph / Twitter tags for link previews. */
export function pageMeta(title: string, description: string, path = "/", options: PageMetaOptions = {}): Metadata {
  const { image, type = "website", publishedTime } = options;
  const images = [image ? { url: image.src, width: image.width, height: image.height, alt: image.alt } : shareImage];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName,
      locale: "en_IN",
      images,
      ...(type === "article" ? { type, publishedTime } : { type }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
  };
}
