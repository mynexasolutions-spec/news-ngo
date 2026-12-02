"use server";

import { redirect } from "next/navigation";
import type { Photo } from "@/lib/data";
import { todayIST } from "@/lib/donations";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { readPhoto, releasePhoto, uploadPhoto } from "@/lib/server/photos";
import { contentChanged } from "@/lib/server/revalidate";

export type BlogFormState = { error?: string; ok?: boolean };
type Result = { error?: string };

const MAX_PHOTOS = 30;

async function getRow(id: number) {
  const { data } = await db().from("blogs").select("cover, images").eq("id", id).maybeSingle();
  return data as { cover: Photo; images: Photo[] } | null;
}

/** Reads and checks the blog form (Add and Edit). */
function readFields(form: FormData) {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const fields = {
    title: get("title"),
    summary: get("summary"),
    body: String(form.get("body") ?? "").replace(/\r\n/g, "\n").trim(),
    published: form.get("published") === "on",
    published_on: get("published_on") || todayIST(),
  };
  if (!fields.title || fields.title.length > 160) return { error: "Title is required (max 160 characters)." };
  if (fields.summary.length > 400) return { error: "Keep the summary under 400 characters." };
  if (fields.body.length > 50000) return { error: "The post is too long (max 50,000 characters)." };
  if (fields.published && !fields.body) return { error: "Write the post before publishing it." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.published_on) || Number.isNaN(Date.parse(fields.published_on)))
    return { error: "Pick a valid date." };
  return { fields };
}

/** URL part from the title, made unique. Titles with no English letters get "post", "post-2"… */
async function uniqueSlug(title: string): Promise<string> {
  const base =
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/, "") || "post";
  const { data } = await db().from("blogs").select("slug");
  const taken = new Set((data ?? []).map((r) => r.slug as string));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function createBlog(_prev: BlogFormState, form: FormData): Promise<BlogFormState> {
  await requireAdmin();
  const read = readFields(form);
  if (!read.fields) return { error: read.error };

  const picked = readPhoto(form.get("cover"));
  if (!picked) return { error: "Choose a cover photo." };
  if ("error" in picked) return picked;

  let cover: Photo;
  try {
    cover = await uploadPhoto(picked.file, "blogs");
  } catch (err) {
    console.error("Blog cover upload failed", err);
    return { error: "Cover photo upload failed. Please try again." };
  }

  const slug = await uniqueSlug(read.fields.title);
  const { data, error } = await db()
    .from("blogs")
    .insert({ slug, ...read.fields, cover, images: [] })
    .select("id")
    .single();
  if (error) {
    console.error("Blog insert failed", error);
    await releasePhoto(cover);
    return { error: "Could not save the post. Please try again." };
  }

  contentChanged("blogs");
  redirect(`/admin/blogs/${data.id}?created=1`);
}

export async function saveBlog(id: number, _prev: BlogFormState, form: FormData): Promise<BlogFormState> {
  await requireAdmin();
  const read = readFields(form);
  if (!read.fields) return { error: read.error };

  const existing = await getRow(id);
  if (!existing) return { error: "This post no longer exists." };

  const picked = readPhoto(form.get("cover"));
  if (picked && "error" in picked) return picked;
  let cover: Photo | undefined;
  if (picked) {
    try {
      cover = await uploadPhoto(picked.file, "blogs");
    } catch (err) {
      console.error("Blog cover upload failed", err);
      return { error: "Cover photo upload failed. Please try again." };
    }
  }

  const { error } = await db()
    .from("blogs")
    .update({ ...read.fields, ...(cover ? { cover } : {}), updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) {
    if (cover) await releasePhoto(cover);
    return { error: "Could not save. Please try again." };
  }
  if (cover) await releasePhoto(existing.cover);
  contentChanged("blogs");
  return { ok: true };
}

/** Publish or unpublish without opening the post. */
export async function setBlogPublished(id: number, published: boolean): Promise<Result | void> {
  await requireAdmin();
  if (published) {
    const { data } = await db().from("blogs").select("body").eq("id", id).maybeSingle();
    if (!data?.body) return { error: "Write the post before publishing it." };
  }
  const { error } = await db()
    .from("blogs")
    .update({ published, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: "Could not update. Please try again." };
  contentChanged("blogs");
}

export async function deleteBlog(id: number): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("blogs").delete().eq("id", id).select("cover, images").maybeSingle();
  if (error) return { error: "Could not delete. Please try again." };
  if (data) {
    for (const photo of [data.cover as Photo, ...((data.images as Photo[]) ?? [])]) await releasePhoto(photo);
  }
  contentChanged("blogs");
  redirect("/admin/blogs");
}

async function setImages(id: number, images: Photo[]) {
  const { error } = await db()
    .from("blogs")
    .update({ images, updated_at: new Date().toISOString() })
    .eq("id", id);
  return error;
}

export async function addBlogPhoto(id: number, _prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const picked = readPhoto(form.get("photo"));
  if (!picked) return { error: "Choose a photo." };
  if ("error" in picked) return picked;
  const row = await getRow(id);
  if (!row) return { error: "This post no longer exists." };
  if (row.images.length >= MAX_PHOTOS) return { error: `A post can have up to ${MAX_PHOTOS} photos.` };

  let photo: Photo;
  try {
    photo = await uploadPhoto(picked.file, "blogs");
  } catch (err) {
    console.error("Blog photo upload failed", err);
    return { error: "Upload failed. Please try again." };
  }
  if (await setImages(id, [...row.images, photo])) {
    await releasePhoto(photo);
    return { error: "Could not save. Please try again." };
  }
  contentChanged("blogs");
  return {};
}

/**
 * Removes a photo. Later photos move up one number, so "[photo N]" lines in the text may need
 * updating; the admin page says so.
 */
export async function removeBlogPhoto(id: number, src: string): Promise<Result | void> {
  await requireAdmin();
  const row = await getRow(id);
  if (!row) return { error: "This post no longer exists." };
  const removed = row.images.find((p) => p.src === src);
  if (!removed) return;
  if (await setImages(id, row.images.filter((p) => p.src !== src))) return { error: "Could not remove. Please try again." };
  await releasePhoto(removed);
  contentChanged("blogs");
}
