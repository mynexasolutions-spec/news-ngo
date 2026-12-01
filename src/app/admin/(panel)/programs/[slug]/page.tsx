import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { getPrograms } from "@/lib/content";
import { programHref } from "@/lib/data";
import PageHeader from "../../../_components/PageHeader";
import ActionButton from "../../../_components/ActionButton";
import AddPhotoForm from "../../../_components/AddPhotoForm";
import { buttonClass } from "../../../_components/form";
import ProgramForm from "../ProgramForm";
import { addProgramPhoto, moveProgramPhoto, removeProgramPhoto, saveProgram } from "../actions";

const iconButton = "grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900";

export default async function EditProgramPage({ params }: PageProps<"/admin/programs/[slug]">) {
  await requireAdmin();
  const { slug } = await params;
  const p = (await getPrograms()).find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        title={p.title}
        subtitle={<Link href="/admin/programs" className="text-brand-blue hover:underline">← All programmes</Link>}
        actions={
          <a href={programHref(p)} target="_blank" rel="noopener noreferrer" className={buttonClass.secondary}>
            View on website ↗
          </a>
        }
      />

      <ProgramForm program={p} action={saveProgram.bind(null, p.slug)} />

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Programme photos</h2>
        <p className="mt-1 text-sm text-slate-500">
          The first photo is the large one in the programme section on the home page; the next three sit under it.
          The programme page also shows gallery photos from the “{p.galleryCat}” category.
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {p.images.map((img, i) => (
            <li key={img.src} className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
              <div className="relative aspect-[4/3] bg-slate-100">
                <Image src={img} alt="" fill sizes="(min-width: 1024px) 30vw, 45vw" className="object-cover" />
                {i === 0 && (
                  <span className="absolute top-2 left-2 rounded-full bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">
                    Main
                  </span>
                )}
              </div>
              <div className="flex justify-end gap-1 p-2">
                <ActionButton
                  action={moveProgramPhoto.bind(null, p.slug, img.src, -1)}
                  disabled={i === 0}
                  label="Move earlier"
                  className={iconButton}
                >
                  <ArrowLeft className="size-4" />
                </ActionButton>
                <ActionButton
                  action={moveProgramPhoto.bind(null, p.slug, img.src, 1)}
                  disabled={i === p.images.length - 1}
                  label="Move later"
                  className={iconButton}
                >
                  <ArrowRight className="size-4" />
                </ActionButton>
                <ActionButton
                  action={removeProgramPhoto.bind(null, p.slug, img.src)}
                  confirm="Remove this photo from the programme?"
                  label="Remove photo"
                  className={`${iconButton} hover:text-red-600`}
                >
                  <Trash2 className="size-4" />
                </ActionButton>
              </div>
            </li>
          ))}
          <li className="rounded-2xl border-2 border-dashed border-slate-200 p-3">
            <AddPhotoForm action={addProgramPhoto.bind(null, p.slug)} />
          </li>
        </ul>
      </section>
    </div>
  );
}
