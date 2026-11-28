import Image from "next/image";
import Link from "next/link";
import { gallery } from "@/lib/data";
import { SectionHeading } from "./ui";

const PREVIEW_COUNT = 8;

/** Home-page teaser: a handful of photos and a button to the full /gallery page. */
export default function GalleryPreview() {
  const photos = gallery.slice(0, PREVIEW_COUNT);

  return (
    <section id="gallery" className="bg-slate-50 py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          eyebrow="Moments from the field"
          title="Photo"
          highlight="Gallery"
          subtitle="Classrooms, training labs, health camps and plantation drives: a look at our work on the ground."
        />

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {photos.map((g, i) => (
            <Link
              key={i}
              href="/gallery"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${(i % 4) * 60}ms` }}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-sm"
              aria-label={`${g.alt} – open gallery`}
            >
              <Image
                src={g.src}
                alt={g.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/gallery"
            className="inline-flex items-center justify-center rounded-full bg-brand-orange px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
          >
            View Full Gallery
          </Link>
        </div>
      </div>
    </section>
  );
}
