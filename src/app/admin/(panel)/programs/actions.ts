"use server";

import { redirect } from "next/navigation";
import { PROGRAM_ACCENTS, type Photo } from "@/lib/data";
import { isProgramIcon } from "@/lib/program-icons";
import { requireAdmin } from "@/lib/server/auth";
import { ensureCategory, findCategory } from "@/lib/server/categories";
import { db } from "@/lib/server/db";
import { readPhoto, releasePhoto, uploadPhoto } from "@/lib/server/photos";
import { contentChanged } from "@/lib/server/revalidate";

export type ProgramFormState = { error?: string; ok?: boolean };
type Result = { error?: string };

const lines = (s: string) =>
  s
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
const paragraphs = (s: string) =>
  s
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);

async function getRow(slug: string) {
  const { data } = await db().from("programs").select("cover, images").eq("slug", slug).maybeSingle();
  return data as { cover: Photo; images: Photo[] } | null;
}

type Fields = {
  title: string;
  short: string;
  tagline: string;
  accent: string;
  icon: string;
  published: boolean;
  paragraphs: string[];
  list_title: string;
  list: string[];
  gallery_cat: string | null;
  /** True if a new gallery category was created while reading the form. */
  newCategory: boolean;
};

/** Reads and checks the programme form (used for both Add and Edit). */
async function readFields(form: FormData): Promise<{ fields: Fields } | { error: string }> {
  const get = (k: string) => String(form.get(k) ?? "").trim();

  const title = get("title");
  const short = get("short");
  const tagline = get("tagline");
  const accent = get("accent");
  const icon = get("icon");
  const listTitle = get("list_title");
  const list = lines(get("list"));
  const paras = paragraphs(get("paragraphs"));

  if (!title || title.length > 120) return { error: "Title is required (max 120 characters)." };
  if (!short || short.length > 60) return { error: "Short name is required (max 60 characters)." };
  if (!tagline || tagline.length > 200) return { error: "Tagline is required (max 200 characters)." };
  if (!(PROGRAM_ACCENTS as readonly string[]).includes(accent)) return { error: "Choose a colour." };
  if (!isProgramIcon(icon)) return { error: "Choose an icon." };
  if (paras.length === 0) return { error: "Write at least one paragraph about the programme." };
  if (paras.length > 8 || paras.some((p) => p.length > 2000)) return { error: "Too much text: up to 8 paragraphs of 2000 characters." };
  if (listTitle.length > 80) return { error: "List heading must be under 80 characters." };
  if (list.length > 24 || list.some((l) => l.length > 150)) return { error: "Up to 24 list items, each under 150 characters." };

  // Gallery category: none, an existing one, or a new one typed in the form.
  const choice = get("gallery_cat");
  let galleryCat: string | null = null;
  let newCategory = false;
  if (choice === "__new__") {
    const made = await ensureCategory(form.get("new_category"));
    if ("error" in made) return made;
    galleryCat = made.name;
    newCategory = made.created;
  } else if (choice) {
    galleryCat = await findCategory(choice);
    if (!galleryCat) return { error: "That gallery category no longer exists. Choose another." };
  }

  return {
    fields: {
      title,
      short,
      tagline,
      accent,
      icon,
      published: form.get("published") === "on",
      paragraphs: paras,
      list_title: listTitle,
      list,
      gallery_cat: galleryCat,
      newCategory,
    },
  };
}

/** URL part from a title ("Adult Literacy & Skills" becomes "adult-literacy-and-skills"), made unique. */
async function uniqueSlug(title: string): Promise<string> {
  let base =
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50)
      .replace(/-+$/, "") || "programme";
  if (base === "new") base = "new-programme"; // /admin/programs/new is the Add page
  const { data } = await db().from("programs").select("slug");
  const taken = new Set((data ?? []).map((r) => r.slug as string));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function createProgram(_prev: ProgramFormState, form: FormData): Promise<ProgramFormState> {
  await requireAdmin();
  const read = await readFields(form);
  if ("error" in read) return read;
  const { newCategory, ...fields } = read.fields;

  const picked = readPhoto(form.get("cover"));
  if (!picked) return { error: "Choose a cover photo." };
  if ("error" in picked) return picked;

  let cover: Photo;
  try {
    cover = await uploadPhoto(picked.file, "programs");
  } catch (err) {
    console.error("Programme cover upload failed", err);
    return { error: "Cover photo upload failed. Please try again." };
  }

  const slug = await uniqueSlug(fields.title);
  const { data: last } = await db()
    .from("programs")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await db()
    .from("programs")
    .insert({ slug, ...fields, cover, images: [], sort_order: (last?.sort_order ?? -1) + 1 });
  if (error) {
    console.error("Programme insert failed", error);
    await releasePhoto(cover);
    return { error: "Could not save the programme. Please try again." };
  }

  contentChanged("programs", ...(newCategory ? (["gallery"] as const) : []));
  redirect(`/admin/programs/${slug}?created=1`);
}

export async function saveProgram(slug: string, _prev: ProgramFormState, form: FormData): Promise<ProgramFormState> {
  await requireAdmin();
  const read = await readFields(form);
  if ("error" in read) return read;
  const { newCategory, ...fields } = read.fields;

  const existing = await getRow(slug);
  if (!existing) return { error: "This programme no longer exists." };

  const picked = readPhoto(form.get("cover"));
  if (picked && "error" in picked) return picked;
  let cover: Photo | undefined;
  if (picked) {
    try {
      cover = await uploadPhoto(picked.file, "programs");
    } catch (err) {
      console.error("Programme cover upload failed", err);
      return { error: "Cover photo upload failed. Please try again." };
    }
  }

  const { error } = await db()
    .from("programs")
    .update({ ...fields, ...(cover ? { cover } : {}), updated_at: new Date().toISOString() })
    .eq("slug", slug);
  if (error) {
    if (cover) await releasePhoto(cover);
    return { error: "Could not save. Please try again." };
  }
  if (cover) await releasePhoto(existing.cover);
  contentChanged("programs", ...(newCategory ? (["gallery"] as const) : []));
  return { ok: true };
}

/** Show or hide a programme on the website without deleting it. */
export async function setProgramVisibility(slug: string, published: boolean): Promise<Result | void> {
  await requireAdmin();
  const { error } = await db()
    .from("programs")
    .update({ published, updated_at: new Date().toISOString() })
    .eq("slug", slug);
  if (error) return { error: "Could not update. Please try again." };
  contentChanged("programs");
}

/** Moves a programme one place earlier (-1) or later (1) in the list, hidden ones included. */
export async function moveProgram(slug: string, step: -1 | 1): Promise<Result | void> {
  await requireAdmin();
  const { data, error } = await db().from("programs").select("slug, sort_order").order("sort_order").order("slug");
  if (error || !data) return { error: "Could not reorder. Please try again." };
  const order = data.map((r) => r.slug as string);
  const i = order.indexOf(slug);
  const j = i + step;
  if (i < 0 || j < 0 || j >= order.length) return;
  [order[i], order[j]] = [order[j], order[i]];
  for (const [pos, s] of order.entries()) {
    if (data.find((d) => d.slug === s)?.sort_order === pos) continue;
    const res = await db().from("programs").update({ sort_order: pos }).eq("slug", s);
    if (res.error) return { error: "Could not reorder. Please try again." };
  }
  contentChanged("programs");
}

/**
 * Deletes a programme and its photos. Refused while donations are recorded under it: hiding it
 * keeps those donations readable.
 */
export async function deleteProgram(slug: string): Promise<Result | void> {
  await requireAdmin();
  const { count, error: countError } = await db()
    .from("donations")
    .select("id", { count: "exact", head: true })
    .eq("program", slug);
  if (countError) return { error: "Could not check donations. Please try again." };
  if ((count ?? 0) > 0) {
    return {
      error: `${count} donation${count === 1 ? " is" : "s are"} recorded under this programme, so it can't be deleted. Hide it instead.`,
    };
  }

  const { data, error } = await db().from("programs").delete().eq("slug", slug).select("cover, images").maybeSingle();
  if (error) return { error: "Could not delete. Please try again." };
  if (data) {
    for (const photo of [data.cover as Photo, ...((data.images as Photo[]) ?? [])]) await releasePhoto(photo);
  }
  contentChanged("programs");
  redirect("/admin/programs");
}

async function setImages(slug: string, images: Photo[]) {
  const { error } = await db()
    .from("programs")
    .update({ images, updated_at: new Date().toISOString() })
    .eq("slug", slug);
  return error;
}

export async function addProgramPhoto(slug: string, _prev: Result, form: FormData): Promise<Result> {
  await requireAdmin();
  const picked = readPhoto(form.get("photo"));
  if (!picked) return { error: "Choose a photo." };
  if ("error" in picked) return picked;
  const row = await getRow(slug);
  if (!row) return { error: "This programme no longer exists." };

  let photo: Photo;
  try {
    photo = await uploadPhoto(picked.file, "programs");
  } catch (err) {
    console.error("Programme photo upload failed", err);
    return { error: "Upload failed. Please try again." };
  }
  if (await setImages(slug, [...row.images, photo])) {
    await releasePhoto(photo);
    return { error: "Could not save. Please try again." };
  }
  contentChanged("programs");
  return {};
}

export async function removeProgramPhoto(slug: string, src: string): Promise<Result | void> {
  await requireAdmin();
  const row = await getRow(slug);
  if (!row) return { error: "This programme no longer exists." };
  const removed = row.images.find((p) => p.src === src);
  if (!removed) return;
  if (await setImages(slug, row.images.filter((p) => p.src !== src))) return { error: "Could not remove. Please try again." };
  await releasePhoto(removed);
  contentChanged("programs");
}

export async function moveProgramPhoto(slug: string, src: string, step: -1 | 1): Promise<Result | void> {
  await requireAdmin();
  const row = await getRow(slug);
  if (!row) return { error: "This programme no longer exists." };
  const images = [...row.images];
  const i = images.findIndex((p) => p.src === src);
  const j = i + step;
  if (i < 0 || j < 0 || j >= images.length) return;
  [images[i], images[j]] = [images[j], images[i]];
  if (await setImages(slug, images)) return { error: "Could not reorder. Please try again." };
  contentChanged("programs");
}
