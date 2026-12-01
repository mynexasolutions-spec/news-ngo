import "server-only";
import { refresh, updateTag } from "next/cache";
import { CONTENT_TAGS } from "@/lib/content";

/**
 * Call at the end of a server action that changed website content: the public pages drop
 * their cached copy and the admin page re-renders with the new data.
 */
export function contentChanged(...tags: (keyof typeof CONTENT_TAGS)[]) {
  for (const t of tags) updateTag(CONTENT_TAGS[t]);
  refresh();
}
