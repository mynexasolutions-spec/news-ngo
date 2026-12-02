// Blog posts: shared by the public /blog pages and the admin.
import type { Photo } from "./data";

export type Blog = {
  id: number;
  /** URL segment: /blog/<slug>. Set once when the post is created. */
  slug: string;
  title: string;
  summary: string;
  cover: Photo;
  /** Plain text, see `parseBlogBody`. */
  body: string;
  images: Photo[];
  published: boolean;
  /** YYYY-MM-DD */
  publishedOn: string;
};

export const blogHref = (b: Pick<Blog, "slug">) => `/blog/${b.slug}`;

export type BlogBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "photo"; photo: Photo; index: number };

const PHOTO_LINE = /^\[photo\s+(\d+)\]$/i;

/**
 * Turns the plain-text body into blocks: an empty line separates paragraphs, a line starting with
 * "## " is a heading, and "[photo 2]" on its own line places the post's second photo there.
 * Photos the text never places are returned in `rest`, to show after the text.
 */
export function parseBlogBody(body: string, images: Photo[]): { blocks: BlogBlock[]; rest: Photo[] } {
  const blocks: BlogBlock[] = [];
  const used = new Set<number>();
  const pushText = (lines: string[]) => {
    const text = lines.join("\n").trim();
    if (text) blocks.push({ type: "paragraph", text });
  };

  for (const chunk of body.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    let para: string[] = [];
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      const photo = PHOTO_LINE.exec(line);
      if (line.startsWith("## ")) {
        pushText(para);
        para = [];
        blocks.push({ type: "heading", text: line.slice(3).trim() });
      } else if (photo) {
        pushText(para);
        para = [];
        const index = Number(photo[1]);
        const p = images[index - 1];
        if (p && !used.has(index)) {
          used.add(index);
          blocks.push({ type: "photo", photo: p, index });
        }
      } else {
        para.push(line);
      }
    }
    pushText(para);
  }
  return { blocks, rest: images.filter((_, i) => !used.has(i + 1)) };
}

/** "2026-12-02" → "02 Dec 2026" */
export function formatBlogDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
