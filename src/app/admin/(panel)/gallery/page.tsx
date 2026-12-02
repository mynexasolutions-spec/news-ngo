import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { getAllPrograms, getGallery, getGalleryCategories } from "@/lib/content";
import PageHeader from "../../_components/PageHeader";
import GalleryUploader from "./GalleryUploader";
import GalleryCard from "./GalleryCard";
import CategoryManager from "./CategoryManager";

export default async function AdminGalleryPage({ searchParams }: PageProps<"/admin/gallery">) {
  await requireAdmin();
  const { cat } = await searchParams;
  const [gallery, categories, programs] = await Promise.all([getGallery(), getGalleryCategories(), getAllPrograms()]);
  const active = typeof cat === "string" && categories.includes(cat) ? cat : undefined;
  const shown = active ? gallery.filter((g) => g.cat === active) : gallery;
  const featured = gallery.filter((g) => g.featured).length;

  const chip = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
      on ? "bg-navy-900 text-white" : "bg-white text-navy-900 ring-1 ring-slate-200 hover:ring-navy-900"
    }`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gallery"
        subtitle={
          <>
            {gallery.length} photos · {featured} shown on the home page (it shows up to 8). Photos also appear on the
            programme page of their category.
          </>
        }
      />

      <GalleryUploader categories={categories} defaultCategory={active} />

      <CategoryManager
        rows={categories.map((name) => ({
          name,
          photos: gallery.filter((g) => g.cat === name).length,
          programs: programs.filter((p) => p.galleryCat === name).length,
        }))}
      />

      <nav className="flex flex-wrap gap-2" aria-label="Filter by category">
        <Link href="/admin/gallery" className={chip(!active)}>
          All ({gallery.length})
        </Link>
        {categories.map((c) => (
          <Link key={c} href={`/admin/gallery?cat=${encodeURIComponent(c)}`} className={chip(active === c)}>
            {c} ({gallery.filter((g) => g.cat === c).length})
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="rounded-3xl bg-white px-6 py-14 text-center text-slate-600 ring-1 ring-slate-200">
          No photos {active ? `in ${active} ` : ""}yet.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((g, i) => (
            <GalleryCard key={g.id} item={g} categories={categories} prevId={shown[i - 1]?.id} nextId={shown[i + 1]?.id} />
          ))}
        </ul>
      )}
    </div>
  );
}
