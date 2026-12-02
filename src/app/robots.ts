import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/** Served at /robots.txt. The admin panel and API stay out of search results. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
