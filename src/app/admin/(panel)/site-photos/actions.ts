"use server";

import type { Photo } from "@/lib/data";
import { SITE_PHOTO_SLOTS, type SitePhoto, type SlotKey } from "@/lib/site-photos";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { readPhoto, releasePhoto, uploadPhoto } from "@/lib/server/photos";
import { contentChanged } from "@/lib/server/revalidate";

export type SlotState = { error?: string; ok?: boolean };

/** Replaces the photo in a slot and/or updates its description. */
export async function saveSitePhoto(slot: SlotKey, _prev: SlotState, form: FormData): Promise<SlotState> {
  await requireAdmin();
  const def = SITE_PHOTO_SLOTS[slot];
  if (!def) return { error: "Unknown photo slot." };

  const alt = def.alt ? String(form.get("alt") ?? "").trim() : "";
  if (def.alt && !alt) return { error: "Describe the photo in a few words." };
  if (alt.length > 200) return { error: "Keep the description under 200 characters." };

  const { data: row } = await db().from("site_photos").select("photo").eq("slot", slot).maybeSingle();
  const current = row?.photo as SitePhoto | undefined;

  const picked = readPhoto(form.get("photo"));
  if (picked && "error" in picked) return picked;
  if (!picked && !current) return { error: "Choose a photo." };

  let uploaded: Photo | undefined;
  if (picked) {
    try {
      uploaded = await uploadPhoto(picked.file, "site");
    } catch (err) {
      console.error("Site photo upload failed", err);
      return { error: "Upload failed. Please try again." };
    }
  }

  const photo: SitePhoto = { ...(uploaded ?? current!), alt };
  const { error } = await db()
    .from("site_photos")
    .upsert({ slot, photo, updated_at: new Date().toISOString() });
  if (error) {
    if (uploaded) await releasePhoto(uploaded);
    return { error: "Could not save. Please try again." };
  }
  if (uploaded) await releasePhoto(current);
  contentChanged("sitePhotos");
  return { ok: true };
}
