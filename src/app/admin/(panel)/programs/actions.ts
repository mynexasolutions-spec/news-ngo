"use server";

import { PROGRAM_ACCENTS, type Photo } from "@/lib/data";
import { requireAdmin } from "@/lib/server/auth";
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

export async function saveProgram(slug: string, _prev: ProgramFormState, form: FormData): Promise<ProgramFormState> {
  await requireAdmin();
  const get = (k: string) => String(form.get(k) ?? "").trim();

  const title = get("title");
  const short = get("short");
  const tagline = get("tagline");
  const accent = get("accent");
  const listTitle = get("list_title");
  const list = lines(get("list"));
  const paras = paragraphs(get("paragraphs"));

  if (!title || title.length > 120) return { error: "Title is required (max 120 characters)." };
  if (!short || short.length > 60) return { error: "Short name is required (max 60 characters)." };
  if (!tagline || tagline.length > 200) return { error: "Tagline is required (max 200 characters)." };
  if (!(PROGRAM_ACCENTS as readonly string[]).includes(accent)) return { error: "Choose a colour." };
  if (paras.length === 0) return { error: "Write at least one paragraph about the programme." };
  if (paras.length > 8 || paras.some((p) => p.length > 2000)) return { error: "Too much text: up to 8 paragraphs of 2000 characters." };
  if (listTitle.length > 80) return { error: "List heading must be under 80 characters." };
  if (list.length > 24 || list.some((l) => l.length > 150)) return { error: "Up to 24 list items, each under 150 characters." };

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
    .update({
      title,
      short,
      tagline,
      accent,
      paragraphs: paras,
      list_title: listTitle,
      list,
      ...(cover ? { cover } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("slug", slug);
  if (error) {
    if (cover) await releasePhoto(cover);
    return { error: "Could not save. Please try again." };
  }
  if (cover) await releasePhoto(existing.cover);
  contentChanged("programs");
  return { ok: true };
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
