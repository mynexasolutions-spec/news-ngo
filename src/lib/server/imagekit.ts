import "server-only";
import ImageKit, { toFile } from "@imagekit/nodejs";

let client: ImageKit | undefined;

function ik(): ImageKit {
  if (!client) {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    if (!privateKey) throw new Error("IMAGEKIT_PRIVATE_KEY is missing");
    client = new ImageKit({ privateKey });
  }
  return client;
}

function endpoint() {
  const url = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;
  if (!url) throw new Error("NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT is missing");
  return url;
}

const ROOT = "/newsngo";

export type Uploaded = { fileId: string; filePath: string; url: string; width?: number; height?: number };

/**
 * Uploads a file into /newsngo/<folder>. Private files (donation proofs) can only be
 * opened through a signed URL from `signedUrl()`.
 */
export async function uploadFile(file: File, folder: string, opts: { private?: boolean } = {}): Promise<Uploaded> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "file";
  const res = await ik().files.upload({
    file: await toFile(Buffer.from(await file.arrayBuffer()), safeName, { type: file.type }),
    fileName: safeName,
    folder: `${ROOT}/${folder}`,
    useUniqueFileName: true,
    isPrivateFile: opts.private ?? false,
  });
  if (!res.fileId || !res.filePath || !res.url) throw new Error("ImageKit upload returned no file");
  return { fileId: res.fileId, filePath: res.filePath, url: res.url, width: res.width, height: res.height };
}

/** Deletes a file; logs and moves on if it is already gone. */
export async function deleteFile(fileId: string | null | undefined) {
  if (!fileId) return;
  try {
    await ik().files.delete(fileId);
  } catch (err) {
    console.error("ImageKit delete failed", fileId, err);
  }
}

/** Short-lived signed URL for a private file. */
export function signedUrl(filePath: string, expiresIn = 300): string {
  return ik().helper.buildSrc({ src: filePath, urlEndpoint: endpoint(), signed: true, expiresIn });
}
