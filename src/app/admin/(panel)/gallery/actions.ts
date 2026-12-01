"use server";

import { GALLERY_CATEGORIES, type GalleryCategory, type Photo } from "@/lib/data";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { readPhoto, releasePhoto, uploadPhoto } from "@/lib/server/photos";
import { contentChanged } from "@/lib/server/revalidate";

type Result = { error?: string };

function readMeta(form: FormData): { caption: string; category: GalleryCategory; featured: boolean } | { error: string } {
  const caption = String(form.get("caption") ?? "").trim();
  const category = String(form.get("category") ?? "");
  if (!caption) return { error: "Write a short caption: it describes the photo to people who can't see it." };
  if (caption.length > 200) return { error: "Keep the caption under 200 characters." };
  if (!(GALLERY_CATEGORIES as readonly string[]).includes(category)) return { error: "Choose a category." };
  return { caption, category: category as GalleryCategory, featured: form.get("featured") === "on" };
}

/** Adds one photo at the top of the gallery. The uploader calls this once per photo. */
export async function addGalleryPhoto(form: FormData): Promise<Result | void> {
  await requireAdmin();
  const meta = readMeta(form);
  if ("error" in meta) return meta;
  const picked = readPhoto(form.get("photo"));
  if (!picked) return { error: "Choose a photo." };
  if ("error" in picked) return picked;

  let photo: Photo;
  try {
    photo = await uploadPhoto(picked.file, "gallery");
  } catch (err) {
    console.error("Gallery upload failed", err);
    return { error: "Upload failed. Please try again." };
  }

  const { data: first } = await db().from("gallery").select("sort_order").order("sort_order").limit(1).maybeSingle();
  const { error } = await db()
    .from("gallery")
    .insert({ photo, ...meta, sort_order: (first?.sort_order ?? 1) - 1 });
  if (error) {
    await releasePhoto(photo);
    return { error: "Could not save the photo. Please try again." };
  }
  contentChanged("gallery");
}

export async function updateGalleryPhoto(id: number, _prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const meta = readMeta(form);
  if ("error" in meta) return meta;
  const { error } = await db().from("gallery").update(meta).eq("id", id);
  if (error) return { error: "Could not save. Please try again." };
  contentChanged("gallery");
  return {};
}

/** Swaps the positions of two photos (used by the ← → buttons). */
export async function swapGalleryPhotos(a: number, b: number): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("gallery").select("id, sort_order").order("sort_order").order("id");
  if (error || !data) return { error: "Could not reorder. Please try again." };

  // Give every photo its own position first, so two photos never share a sort_order.
  const order = data.map((r) => r.id);
  const ia = order.indexOf(a);
  const ib = order.indexOf(b);
  if (ia < 0 || ib < 0) return { error: "That photo no longer exists." };
  [order[ia], order[ib]] = [order[ib], order[ia]];

  const changed = order
    .map((id, i) => ({ id, sort_order: i }))
    .filter((r) => data.find((d) => d.id === r.id)?.sort_order !== r.sort_order);
  for (const r of changed) {
    const res = await db().from("gallery").update({ sort_order: r.sort_order }).eq("id", r.id);
    if (res.error) return { error: "Could not reorder. Please try again." };
  }
  contentChanged("gallery");
}

export async function deleteGalleryPhoto(id: number): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("gallery").delete().eq("id", id).select("photo").maybeSingle();
  if (error) return { error: "Could not delete. Please try again." };
  await releasePhoto(data?.photo as Photo | undefined);
  contentChanged("gallery");
}
