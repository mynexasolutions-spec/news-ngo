"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import type { Photo } from "@/lib/data";
import { resizeImage } from "./resize";

/**
 * File picker for one photo. The chosen photo is resized in the browser and put back into the
 * input, so the surrounding <form> uploads the smaller file under `name`.
 */
export default function PhotoInput({
  name = "photo",
  current,
  keepPng = false,
  maxSize = 2000,
  required = false,
  aspect = "aspect-[4/3]",
  fit = "object-cover",
  onChosen,
}: {
  name?: string;
  current?: Photo | null;
  keepPng?: boolean;
  maxSize?: number;
  required?: boolean;
  aspect?: string;
  fit?: "object-cover" | "object-contain";
  onChosen?: (chosen: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  async function choose(file: File | undefined) {
    if (!file || !input.current) return;
    setBusy(true);
    const resized = await resizeImage(file, { maxSize, keepPng });
    const dt = new DataTransfer();
    dt.items.add(resized);
    input.current.files = dt.files;
    setPreview(URL.createObjectURL(resized));
    setBusy(false);
    onChosen?.(true);
  }

  return (
    <div>
      <label
        className={`group relative block ${aspect} cursor-pointer overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 transition hover:ring-brand-orange`}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimisable
          <img src={preview} alt="New photo preview" className={`size-full ${fit}`} />
        ) : current ? (
          <Image src={current} alt="Current photo" fill sizes="400px" className={fit} />
        ) : (
          <span className="grid size-full place-items-center text-slate-400">
            <ImagePlus className="size-8" />
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-navy-950/70 px-3 py-2 text-center text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
          {busy ? "Preparing…" : preview ? "Choose a different photo" : current ? "Replace photo" : "Choose photo"}
        </span>
        <input
          ref={input}
          name={name}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={required}
          className="sr-only"
          onChange={(e) => choose(e.target.files?.[0])}
        />
      </label>
      {preview && <p className="mt-1.5 text-xs font-semibold text-brand-orange">New photo chosen. Save to upload it.</p>}
    </div>
  );
}
