"use server";

import type { GalleryCategory, Photo } from "@/lib/data";
import { requireAdmin } from "@/lib/server/auth";
import { cleanCategoryName, ensureCategory, findCategory } from "@/lib/server/categories";
import { db } from "@/lib/server/db";
import { readPhoto, releasePhoto, uploadPhoto } from "@/lib/server/photos";
import { contentChanged } from "@/lib/server/revalidate";

type Result = { error?: string };

async function readMeta(
  form: FormData,
): Promise<{ caption: string; category: GalleryCategory; featured: boolean } | { error: string }> {
  const caption = String(form.get("caption") ?? "").trim();
  if (!caption) return { error: "Write a short caption: it describes the photo to people who can't see it." };
  if (caption.length > 200) return { error: "Keep the caption under 200 characters." };
  const category = await findCategory(String(form.get("category") ?? ""));
  if (!category) return { error: "Choose a category." };
  return { caption, category, featured: form.get("featured") === "on" };
}

/** Adds one photo at the top of the gallery. The uploader calls this once per photo. */
export async function addGalleryPhoto(form: FormData): Promise<Result | void> {
  await requireAdmin();
  const meta = await readMeta(form);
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
  const meta = await readMeta(form);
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

// ───────────────────────── Categories ─────────────────────────

export async function addCategory(_prev: Result, form: FormData): Promise<Result & { ok?: boolean }> {
  await requireAdmin();
  const res = await ensureCategory(form.get("name"));
  if ("error" in res) return res;
  if (!res.created) return { error: `“${res.name}” already exists.` };
  contentChanged("gallery");
  return { ok: true };
}

/** Renames a category everywhere it is used: photos and programmes follow. */
export async function renameCategory(oldName: string, _prev: Result, form: FormData): Promise<Result & { ok?: boolean }> {
  await requireAdmin();
  const cleaned = cleanCategoryName(form.get("name"));
  if ("error" in cleaned) return cleaned;
  const name = cleaned.name;
  if (name === oldName) return { ok: true };

  const clash = await findCategory(name);
  if (clash && clash.toLowerCase() !== oldName.toLowerCase()) return { error: `“${clash}” already exists.` };

  const steps = [
    db().from("gallery_categories").update({ name }).eq("name", oldName),
    db().from("gallery").update({ category: name }).eq("category", oldName),
    db().from("programs").update({ gallery_cat: name }).eq("gallery_cat", oldName),
  ];
  for (const step of steps) {
    const { error } = await step;
    if (error) return { error: "Could not rename. Please try again." };
  }
  contentChanged("gallery", "programs");
  return { ok: true };
}

/** Only an unused category can be deleted, so no photo or programme is left without one. */
export async function deleteCategory(name: string): Promise<Result | void> {
  await requireAdmin();
  const [photos, programs] = await Promise.all([
    db().from("gallery").select("id", { count: "exact", head: true }).eq("category", name),
    db().from("programs").select("slug", { count: "exact", head: true }).eq("gallery_cat", name),
  ]);
  if (photos.error || programs.error) return { error: "Could not check the category. Please try again." };
  if ((photos.count ?? 0) > 0 || (programs.count ?? 0) > 0) {
    const parts = [
      photos.count ? `${photos.count} photo${photos.count > 1 ? "s" : ""}` : "",
      programs.count ? `${programs.count} programme${programs.count > 1 ? "s" : ""}` : "",
    ].filter(Boolean);
    return { error: `“${name}” is used by ${parts.join(" and ")}. Move them to another category first.` };
  }
  const { error } = await db().from("gallery_categories").delete().eq("name", name);
  if (error) return { error: "Could not delete. Please try again." };
  contentChanged("gallery");
}
