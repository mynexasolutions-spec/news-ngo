import Image from "next/image";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { getPrograms } from "@/lib/content";
import { programHref } from "@/lib/data";
import PageHeader from "../../_components/PageHeader";

export default async function AdminProgramsPage() {
  await requireAdmin();
  const programs = await getPrograms();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Programs"
        subtitle="Edit the text and photos of each programme. Changes show on the home page, the Programs page and the programme's own page."
      />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {programs.map((p) => (
          <li key={p.slug} className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
            <div className="relative aspect-[16/9] bg-slate-100">
              <Image src={p.cover} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 95vw" className="object-cover" />
            </div>
            <div className="p-5">
              <h2 className="font-display text-lg font-bold text-navy-900">{p.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{p.tagline}</p>
              <p className="mt-2 text-xs text-slate-500">
                {p.images.length} photos · {p.list.length} list items
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
                <Link
                  href={`/admin/programs/${p.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-4 py-2 text-white hover:bg-brand-orange-dark"
                >
                  <Pencil className="size-4" /> Edit
                </Link>
                <a href={programHref(p)} target="_blank" rel="noopener noreferrer" className="px-2 py-2 text-brand-blue hover:underline">
                  View on website ↗
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
