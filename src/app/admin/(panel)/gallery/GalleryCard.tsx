"use client";

import Image from "next/image";
import { useActionState } from "react";
import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import type { GalleryItem } from "@/lib/data";
import ActionButton from "../../_components/ActionButton";
import { buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { deleteGalleryPhoto, swapGalleryPhotos, updateGalleryPhoto } from "./actions";

const iconButton = "grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900";

export default function GalleryCard({
  item,
  categories,
  prevId,
  nextId,
}: {
  item: GalleryItem;
  categories: string[];
  prevId?: number;
  nextId?: number;
}) {
  const [state, action, pending] = useActionState(updateGalleryPhoto.bind(null, item.id), {});
  const onSubmit = useKeepValuesSubmit(action);

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
      <div className="relative aspect-[4/3] bg-slate-100">
        <Image src={item.src} alt={item.alt} fill sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 95vw" className="object-cover" />
        {item.featured && (
          <span className="absolute top-2 left-2 rounded-full bg-brand-orange px-2.5 py-1 text-xs font-bold text-white">
            On home page
          </span>
        )}
      </div>
      <form onSubmit={onSubmit} className="flex flex-1 flex-col gap-2 p-3">
        <textarea
          name="caption"
          defaultValue={item.alt}
          rows={2}
          maxLength={200}
          required
          aria-label="Caption"
          className={`${inputClass} resize-none text-sm`}
        />
        <select name="category" defaultValue={item.cat} aria-label="Category" className={`${inputClass} text-sm`}>
          {(categories.includes(item.cat) ? categories : [...categories, item.cat]).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" name="featured" defaultChecked={item.featured} className="size-4 accent-brand-orange" />
          Show on home page
        </label>
        {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
        <div className="mt-auto flex items-center gap-1 pt-1">
          <button type="submit" disabled={pending} className={`${buttonClass.primary} px-4 py-2`}>
            {pending ? "Saving…" : "Save"}
          </button>
          <span className="ml-auto" />
          <ActionButton
            action={swapGalleryPhotos.bind(null, item.id, prevId ?? 0)}
            disabled={!prevId}
            label="Move earlier"
            className={iconButton}
          >
            <ArrowLeft className="size-4" />
          </ActionButton>
          <ActionButton
            action={swapGalleryPhotos.bind(null, item.id, nextId ?? 0)}
            disabled={!nextId}
            label="Move later"
            className={iconButton}
          >
            <ArrowRight className="size-4" />
          </ActionButton>
          <ActionButton
            action={deleteGalleryPhoto.bind(null, item.id)}
            confirm="Delete this photo from the website?"
            label="Delete photo"
            className={`${iconButton} hover:text-red-600`}
          >
            <Trash2 className="size-4" />
          </ActionButton>
        </div>
      </form>
    </li>
  );
}
