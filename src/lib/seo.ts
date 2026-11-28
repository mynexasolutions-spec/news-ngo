import type { Metadata } from "next";

/**
 * Public URL of the live site. Link previews (WhatsApp, Facebook, LinkedIn…) need absolute
 * image URLs, so set NEXT_PUBLIC_SITE_URL (e.g. https://www.newsngo.org) when deploying.
 */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const siteName = "NEWS NGO – Nice Education Welfare Society";

/** Logo card shown when a link is shared (public/og-image.png, 1200×630). */
const shareImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "NEWS NGO – Nice Education Welfare Society: Education & Skills for a Better Tomorrow",
};

/** Title + description for a page, repeated into Open Graph / Twitter tags for link previews. */
export function pageMeta(title: string, description: string, path = "/"): Metadata {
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
      type: "website",
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
  };
}
