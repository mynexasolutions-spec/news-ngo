import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { getAllPrograms } from "@/lib/content";
import { programHref } from "@/lib/data";
import PageHeader from "../../_components/PageHeader";
import { buttonClass } from "../../_components/form";
import ProgramCardActions from "./ProgramCardActions";

export default async function AdminProgramsPage() {
  await requireAdmin();
  const programs = await getAllPrograms();
  const visible = programs.filter((p) => p.published).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Programs"
        subtitle={
          <>
            {programs.length} programme{programs.length === 1 ? "" : "s"}, {visible} shown on the website. Changes show
            on the home page, the Programs page and each programme&apos;s own page.
          </>
        }
        actions={
          <Link href="/admin/programs/new" className={buttonClass.primary}>
            <Plus className="size-4" /> Add programme
          </Link>
        }
      />

      {programs.length === 0 ? (
        <div className="rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-slate-200">
          <p className="font-display text-xl font-bold text-navy-900">No programmes yet</p>
          <p className="mt-2 text-slate-600">Add the first one and it will appear on the website.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {programs.map((p, i) => (
            <li
              key={p.slug}
              className={`overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200 ${p.published ? "" : "opacity-80"}`}
            >
              <div className="relative aspect-[16/9] bg-slate-100">
                <Image
                  src={p.cover}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 95vw"
                  className={`object-cover ${p.published ? "" : "grayscale"}`}
                />
                {!p.published && (
                  <span className="absolute top-3 left-3 rounded-full bg-navy-900 px-3 py-1 text-xs font-bold text-white">
                    Hidden
                  </span>
                )}
              </div>
              <div className="p-5">
                <h2 className="font-display text-lg font-bold text-navy-900">{p.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{p.tagline}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {p.images.length} photos · {p.list.length} list items
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold">
                  <Link
                    href={`/admin/programs/${p.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-4 py-2 text-white hover:bg-brand-orange-dark"
                  >
                    <Pencil className="size-4" /> Edit
                  </Link>
                  {p.published && (
                    <a href={programHref(p)} target="_blank" rel="noopener noreferrer" className="py-2 text-brand-blue hover:underline">
                      View ↗
                    </a>
                  )}
                  <span className="ml-auto">
                    <ProgramCardActions
                      slug={p.slug}
                      title={p.title}
                      published={p.published}
                      first={i === 0}
                      last={i === programs.length - 1}
                    />
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
