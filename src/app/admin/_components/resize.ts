// Shrinks photos in the browser before upload: phone photos are often 4–8 MB, but the website
// never shows them wider than ~2000px. Smaller uploads are faster on mobile data too.

export async function resizeImage(file: File, { maxSize = 2000, keepPng = false } = {}): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file; // a format the browser can't read (e.g. HEIC); the server will say which types work
  }

  const png = keepPng && file.type === "image/png";
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const alreadyFine =
    scale === 1 && file.size < 1.5 * 1024 * 1024 && (png || file.type === "image/jpeg" || file.type === "image/webp");
  if (alreadyFine) {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  if (!png) {
    ctx.fillStyle = "#ffffff"; // transparent areas would turn black in a JPEG
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const type = png ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  if (!blob) return file;
  const base = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${base}.${png ? "png" : "jpg"}`, { type });
}
