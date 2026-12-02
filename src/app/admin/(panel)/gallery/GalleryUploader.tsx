"use client";

import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import type { GalleryCategory } from "@/lib/data";
import { buttonClass, inputClass } from "../../_components/form";
import { resizeImage } from "../../_components/resize";
import { addGalleryPhoto } from "./actions";

type Pending = {
  key: string;
  file: File;
  preview: string;
  caption: string;
  category: GalleryCategory;
  featured: boolean;
  status: "ready" | "uploading" | "done" | "error";
  error?: string;
};

/** Pick several photos, give each a caption and category, then upload them one after another. */
export default function GalleryUploader({
  categories,
  defaultCategory,
}: {
  categories: GalleryCategory[];
  defaultCategory?: GalleryCategory;
}) {
  const [items, setItems] = useState<Pending[]>([]);
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  const update = (key: string, patch: Partial<Pending>) =>
    setItems((list) => list.map((it) => (it.key === key ? { ...it, ...patch } : it)));

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    const added: Pending[] = [];
    for (const f of Array.from(files)) {
      const file = await resizeImage(f);
      added.push({
        key: `${f.name}-${f.lastModified}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
        caption: "",
        category: defaultCategory ?? categories[0] ?? "",
        featured: false,
        status: "ready",
      });
    }
    setItems((list) => [...list, ...added]);
    if (picker.current) picker.current.value = "";
  }

  function remove(key: string) {
    setItems((list) => {
      const it = list.find((i) => i.key === key);
      if (it) URL.revokeObjectURL(it.preview);
      return list.filter((i) => i.key !== key);
    });
  }

  async function uploadAll() {
    const todo = items.filter((i) => i.status === "ready" || i.status === "error");
    const missing = todo.find((i) => !i.caption.trim());
    if (missing) {
      update(missing.key, { status: "error", error: "Add a caption first." });
      return;
    }
    setBusy(true);
    // Last first, so the photos end up in the gallery in the order they are listed here.
    for (const it of [...todo].reverse()) {
      update(it.key, { status: "uploading", error: undefined });
      const fd = new FormData();
      fd.set("photo", it.file);
      fd.set("caption", it.caption.trim());
      fd.set("category", it.category);
      if (it.featured) fd.set("featured", "on");
      const res = await addGalleryPhoto(fd).catch(() => ({ error: "Upload failed. Please try again." }));
      update(it.key, res?.error ? { status: "error", error: res.error } : { status: "done" });
    }
    setBusy(false);
    // Clear the ones that went through; failed ones stay for another try.
    setItems((list) => {
      list.filter((i) => i.status === "done").forEach((i) => URL.revokeObjectURL(i.preview));
      return list.filter((i) => i.status !== "done");
    });
  }

  return (
    <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-navy-900">Add photos</h2>
          <p className="text-sm text-slate-500">New photos appear at the start of the gallery. JPG, PNG or WEBP.</p>
        </div>
        {categories.length === 0 ? (
          <p className="text-sm font-semibold text-slate-500">Add a category below first.</p>
        ) : (
        <label className={`${buttonClass.secondary} cursor-pointer`}>
          <ImagePlus className="size-4" /> Choose photos
          <input
            ref={picker}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(e) => pick(e.target.files)}
          />
        </label>
        )}
      </div>

      {items.length > 0 && (
        <>
          <ul className="mt-5 space-y-3">
            {items.map((it) => (
              <li key={it.key} className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-3 sm:flex-row sm:items-start">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={it.preview} alt="" className="aspect-[4/3] w-full rounded-xl object-cover sm:w-36" />
                <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_180px]">
                  <input
                    value={it.caption}
                    onChange={(e) => update(it.key, { caption: e.target.value, status: it.status === "error" ? "ready" : it.status, error: undefined })}
                    placeholder="Caption, e.g. Women at the sewing class"
                    maxLength={200}
                    disabled={it.status === "uploading"}
                    className={inputClass}
                    aria-label="Caption"
                  />
                  <select
                    value={it.category}
                    onChange={(e) => update(it.key, { category: e.target.value })}
                    disabled={it.status === "uploading"}
                    className={inputClass}
                    aria-label="Category"
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={it.featured}
                      onChange={(e) => update(it.key, { featured: e.target.checked })}
                      className="size-4 accent-brand-orange"
                    />
                    Show on home page
                  </label>
                  <p className="text-sm sm:text-right">
                    {it.status === "uploading" && <span className="font-semibold text-brand-blue">Uploading…</span>}
                    {it.status === "error" && <span className="font-semibold text-red-600">{it.error}</span>}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(it.key)}
                  disabled={it.status === "uploading"}
                  className="self-end rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-600 sm:self-start"
                  aria-label="Remove from upload list"
                >
                  <X className="size-5" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end">
            <button type="button" onClick={uploadAll} disabled={busy} className={buttonClass.primary}>
              <Upload className="size-4" /> {busy ? "Uploading…" : `Upload ${items.length} photo${items.length > 1 ? "s" : ""}`}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
