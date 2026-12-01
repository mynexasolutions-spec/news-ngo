import "server-only";
import type { Photo } from "@/lib/data";
import { db } from "./db";
import { deleteFile, uploadFile } from "./imagekit";

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
// Kept under 4.5 MB: common hosts (e.g. Vercel) reject larger request bodies before our code runs.
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

const GRAY_BLUR = "data:image/gif;base64,R0lGODlhAQABAIAAAMvV4wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==";

/** Returns the uploaded image file, an error message, or null when nothing was chosen. */
export function readPhoto(entry: FormDataEntryValue | null): { file: File } | { error: string } | null {
  if (!(entry instanceof File) || entry.size === 0) return null;
  if (!PHOTO_TYPES.includes(entry.type)) return { error: "Photos must be JPG, PNG or WEBP." };
  if (entry.size > MAX_PHOTO_BYTES) return { error: "Photo must be under 4 MB." };
  return { file: entry };
}

/** Tiny blurred copy for next/image's placeholder, made by ImageKit's resizer. */
async function blurFor(src: string, width: number, height: number) {
  const blurWidth = 8;
  const blurHeight = Math.max(1, Math.round((blurWidth * height) / width));
  try {
    const res = await fetch(`${src}?tr=w-${blurWidth},h-${blurHeight},q-50,f-jpg`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const b64 = Buffer.from(await res.arrayBuffer()).toString("base64");
    return { blurDataURL: `data:image/jpeg;base64,${b64}`, blurWidth, blurHeight };
  } catch (err) {
    console.error("Blur placeholder failed, using plain gray", src, err);
    return { blurDataURL: GRAY_BLUR };
  }
}

/** Uploads a website photo (public) to /newsngo/<folder> and returns it ready for next/image. */
export async function uploadPhoto(file: File, folder: string): Promise<Photo> {
  const up = await uploadFile(file, folder);
  const width = up.width ?? 1600;
  const height = up.height ?? 1200;
  return { fileId: up.fileId, src: up.url, width, height, ...(await blurFor(up.url, width, height)) };
}

/**
 * Deletes a photo from ImageKit once nothing on the website uses it any more.
 * Call after the row that pointed at it has been changed or removed.
 */
export async function releasePhoto(photo: Pick<Photo, "fileId"> | null | undefined) {
  const fid = photo?.fileId;
  if (!fid) return;
  const { data, error } = await db().rpc("file_in_use", { fid });
  if (error) {
    console.error("file_in_use check failed; keeping the file", fid, error);
    return;
  }
  if (!data) await deleteFile(fid);
}
