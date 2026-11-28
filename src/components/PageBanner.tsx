import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { photos } from "@/lib/data";

type Crumb = { label: string; href?: string };

/** Navy banner with breadcrumb used at the top of every inner page. */
export default function PageBanner({
  title,
  crumbs,
  image = photos.heroLab,
  children,
}: {
  title: string;
  /** Trail after "Home"; the last item is the current page. */
  crumbs: Crumb[];
  image?: StaticImageData;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-900 pt-[72px]">
      <Image
        src={image}
        alt=""
        fill
        preload
        placeholder="blur"
        sizes="100vw"
        className="object-cover"
      />
      {/* Dark on the left for readable text, photo shows through on the right */}
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-900/65 to-navy-900/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 to-transparent" />
      <div className="container-x relative py-14 sm:py-20 lg:py-24">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-white">
            <li>
              <Link href="/" className="hover:text-brand-orange">
                Home
              </Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                <span aria-hidden>/</span>
                {c.href && i < crumbs.length - 1 ? (
                  <Link href={c.href} className="hover:text-brand-orange">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-brand-orange" aria-current="page">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-4 max-w-3xl font-display text-3xl leading-tight font-bold text-white sm:text-5xl">
          {title}
        </h1>
        {children && <p className="mt-4 max-w-2xl text-para text-white">{children}</p>}
      </div>
    </section>
  );
}
