import type { MetadataRoute } from "next";
import { getBlogs, getPrograms } from "@/lib/content";
import { programHref } from "@/lib/data";
import { blogHref } from "@/lib/blogs";
import { absoluteUrl } from "@/lib/seo";

type Entry = MetadataRoute.Sitemap[number];

const STATIC_PAGES: { path: string; changeFrequency: Entry["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/programs", changeFrequency: "monthly", priority: 0.9 },
  { path: "/support-us", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
  { path: "/compliance", changeFrequency: "monthly", priority: 0.5 },
  { path: "/gallery", changeFrequency: "weekly", priority: 0.6 },
  { path: "/careers", changeFrequency: "weekly", priority: 0.6 },
];

/**
 * Served at /sitemap.xml. Programmes and blog posts come from the database, so pages the admin
 * publishes show up here on their own; hidden programmes and draft posts are left out.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programs, blogs] = await Promise.all([getPrograms(), getBlogs()]);
  const url = absoluteUrl;

  return [
    ...STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({ url: url(path), changeFrequency, priority })),
    ...programs.map((p) => ({
      url: url(programHref(p)),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [url(p.cover.src)],
    })),
    ...blogs.map((b) => ({
      url: url(blogHref(b)),
      lastModified: b.publishedOn,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      images: [url(b.cover.src)],
    })),
  ];
}
