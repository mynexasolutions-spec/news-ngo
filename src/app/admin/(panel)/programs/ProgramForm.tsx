"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { PROGRAM_ACCENTS, type Program } from "@/lib/data";
import { PROGRAM_ICON_OPTIONS } from "@/lib/program-icons";
import { programIcon } from "@/components/landing-views";
import { Field, buttonClass, inputClass } from "../../_components/form";
import PhotoInput from "../../_components/PhotoInput";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import type { ProgramFormState } from "./actions";

const accentLabel: Record<Program["accent"], string> = {
  blue: "Blue",
  orange: "Orange",
  green: "Green",
  rose: "Rose",
  emerald: "Emerald",
};

const NEW_CATEGORY = "__new__";

/** Edits a programme, or creates one when `program` is not given. */
export default function ProgramForm({
  program: p,
  categories,
  action,
  submitLabel = "Save programme",
}: {
  program?: Program;
  categories: string[];
  action: (prev: ProgramFormState, form: FormData) => Promise<ProgramFormState>;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);
  const [category, setCategory] = useState(p?.galleryCat ?? "");

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Basics</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-[220px_1fr]">
          <div>
            <span className="mb-1.5 block text-sm font-bold text-navy-900">
              Cover photo{!p && <span className="text-brand-orange"> *</span>}
            </span>
            <PhotoInput key={p?.cover.src ?? "new"} name="cover" current={p?.cover} required={!p} />
            <p className="mt-1.5 text-xs text-slate-500">Used on the programme card and banner.</p>
          </div>
          <div className="grid gap-5">
            <Field label="Title" required>
              <input name="title" defaultValue={p?.title} required maxLength={120} className={inputClass} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
              <Field label="Short name" required hint="Used in menus and small labels.">
                <input name="short" defaultValue={p?.short} required maxLength={60} className={inputClass} />
              </Field>
              <Field label="Colour">
                <select name="accent" defaultValue={p?.accent ?? "orange"} className={inputClass}>
                  {PROGRAM_ACCENTS.map((a) => (
                    <option key={a} value={a}>
                      {accentLabel[a]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Tagline" required hint="One line under the title.">
              <input name="tagline" defaultValue={p?.tagline} required maxLength={200} className={inputClass} />
            </Field>
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-bold text-navy-900">Icon</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
            {PROGRAM_ICON_OPTIONS.map((o) => {
              const Icon = programIcon(o.value);
              return (
                <label key={o.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="icon"
                    value={o.value}
                    defaultChecked={(p?.icon ?? "sparkles") === o.value}
                    className="peer sr-only"
                  />
                  <span className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 px-2 py-3 text-xs font-semibold text-slate-600 transition peer-checked:border-brand-orange peer-checked:bg-brand-orange-soft peer-checked:text-brand-orange peer-focus-visible:ring-4 peer-focus-visible:ring-brand-orange/20 hover:border-slate-400">
                    <Icon className="size-6" />
                    {o.label}
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-1.5 text-sm text-slate-500">Shown on the programme card.</p>
        </fieldset>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Text</h2>
        <div className="mt-5 grid gap-5">
          <Field label="About the programme" required hint="Leave an empty line between paragraphs.">
            <textarea
              name="paragraphs"
              defaultValue={p?.paragraphs.join("\n\n")}
              rows={8}
              required
              className={`${inputClass} resize-y`}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-[260px_1fr]">
            <Field label="List heading" hint="e.g. Courses offered">
              <input name="list_title" defaultValue={p?.listTitle} maxLength={80} className={inputClass} />
            </Field>
            <Field label="List items" hint="One item per line.">
              <textarea name="list" defaultValue={p?.list.join("\n")} rows={6} className={`${inputClass} resize-y`} />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Gallery and visibility</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field
            label="Gallery category"
            hint="Photos from this gallery category also appear on the programme page."
          >
            <select
              name="gallery_cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option value="">None (only this programme&apos;s own photos)</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value={NEW_CATEGORY}>＋ New category…</option>
            </select>
          </Field>
          {category === NEW_CATEGORY && (
            <Field label="New category name" required hint="Also becomes a filter on the Gallery page once it has photos.">
              <input name="new_category" required maxLength={30} className={inputClass} placeholder="e.g. Nutrition" />
            </Field>
          )}
        </div>
        <label className="mt-6 flex items-start gap-3">
          <input
            type="checkbox"
            name="published"
            defaultChecked={p ? p.published : true}
            className="mt-1 size-4 accent-brand-orange"
          />
          <span>
            <span className="block text-sm font-bold text-navy-900">Show on the website</span>
            <span className="block text-sm text-slate-500">
              Untick to keep it hidden while you prepare it. Hidden programmes are not shown anywhere on the site.
            </span>
          </span>
        </label>
      </section>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-5 py-3.5 font-semibold text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && !pending && (
        <p role="status" className="flex items-center gap-2 rounded-2xl bg-green-50 px-5 py-3.5 font-semibold text-green-800">
          <CheckCircle2 className="size-5" /> Saved. The website is updated.
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass.primary}>
        <Save className="size-4" /> {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
