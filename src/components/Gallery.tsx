"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { GalleryItem } from "@/lib/data";

/** Full gallery for the /gallery page: category filters, masonry grid and a lightbox. */
export default function GalleryBrowser({ gallery, categories }: { gallery: GalleryItem[]; categories: string[] }) {
  // Only categories that have photos are offered as filters.
  const filters = useMemo(() => ["All", ...categories.filter((c) => gallery.some((g) => g.cat === c))], [categories, gallery]);
  const [chosen, setFilter] = useState("All");
  const filter = filters.includes(chosen) ? chosen : "All";
  const [active, setActive] = useState<number | null>(null);

  const items = useMemo<GalleryItem[]>(
    () => (filter === "All" ? gallery : gallery.filter((g) => g.cat === filter)),
    [filter, gallery],
  );

  const step = useCallback(
    (d: number) => setActive((i) => (i === null ? i : (i + d + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active, step]);

  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <div className="container-x">
        <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter photos">
          {filters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-5 py-2.5 text-base font-semibold transition ${
                filter === f
                  ? "bg-navy-900 text-white shadow-lg"
                  : "bg-white text-ink ring-1 ring-slate-200 hover:text-brand-orange hover:ring-brand-orange/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-10 columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
          {items.map((g, i) => (
            <button
              key={`${filter}-${g.id}`}
              type="button"
              onClick={() => setActive(i)}
              className="group relative mb-3 block w-full overflow-hidden rounded-2xl break-inside-avoid shadow-sm sm:mb-4"
              aria-label={`Open photo: ${g.alt}`}
            >
              <Image
                src={g.src}
                alt={g.alt}
                placeholder="blur"
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="h-auto w-full transition duration-500 group-hover:scale-105"
              />
              {/* Captions always visible: below the photo on phones, overlaid from sm up */}
              <span className="block bg-white px-3 py-2.5 text-left text-base leading-snug font-semibold text-ink sm:hidden">
                {g.alt}
              </span>
              <span className="absolute inset-x-0 bottom-0 hidden items-end sm:flex bg-gradient-to-t from-navy-950/90 via-navy-950/60 to-transparent px-3 pt-12 pb-3 sm:px-4 sm:pb-4">
                <span className="flex w-full items-end justify-between gap-2 text-left text-base leading-snug font-semibold text-white sm:text-lg">
                  <span className="line-clamp-2 drop-shadow">{g.alt}</span>
                  <Expand className="mb-0.5 hidden size-5 shrink-0 sm:block" />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {active !== null && items[active] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/95 p-4 backdrop-blur"
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setActive(null)}
            className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="size-6" />
          </button>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            className="absolute left-2 z-10 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft className="size-7" />
          </button>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image
              src={items[active].src}
              alt={items[active].alt}
              sizes="90vw"
              className="mx-auto h-auto max-h-[80vh] w-auto rounded-xl object-contain"
            />
            <figcaption className="mt-4 text-center text-base text-white">
              {items[active].alt}
              <span className="ml-2 text-white">
                {active + 1} / {items.length}
              </span>
            </figcaption>
          </figure>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            className="absolute right-2 z-10 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-6"
          >
            <ChevronRight className="size-7" />
          </button>
        </div>
      )}
    </section>
  );
}
