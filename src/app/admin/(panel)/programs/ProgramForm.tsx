"use client";

import { useActionState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { PROGRAM_ACCENTS, type Program } from "@/lib/data";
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

export default function ProgramForm({
  program: p,
  action,
}: {
  program: Program;
  action: (prev: ProgramFormState, form: FormData) => Promise<ProgramFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Basics</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-[220px_1fr]">
          <div>
            <span className="mb-1.5 block text-sm font-bold text-navy-900">Cover photo</span>
            <PhotoInput key={p.cover.src} name="cover" current={p.cover} />
            <p className="mt-1.5 text-xs text-slate-500">Used on the programme card and banner.</p>
          </div>
          <div className="grid gap-5">
            <Field label="Title" required>
              <input name="title" defaultValue={p.title} required maxLength={120} className={inputClass} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
              <Field label="Short name" required hint="Used in menus and small labels.">
                <input name="short" defaultValue={p.short} required maxLength={60} className={inputClass} />
              </Field>
              <Field label="Colour">
                <select name="accent" defaultValue={p.accent} className={inputClass}>
                  {PROGRAM_ACCENTS.map((a) => (
                    <option key={a} value={a}>
                      {accentLabel[a]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Tagline" required hint="One line under the title.">
              <input name="tagline" defaultValue={p.tagline} required maxLength={200} className={inputClass} />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Text</h2>
        <div className="mt-5 grid gap-5">
          <Field label="About the programme" required hint="Leave an empty line between paragraphs.">
            <textarea
              name="paragraphs"
              defaultValue={p.paragraphs.join("\n\n")}
              rows={8}
              required
              className={`${inputClass} resize-y`}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-[260px_1fr]">
            <Field label="List heading" hint="e.g. Courses offered">
              <input name="list_title" defaultValue={p.listTitle} maxLength={80} className={inputClass} />
            </Field>
            <Field label="List items" hint="One item per line.">
              <textarea name="list" defaultValue={p.list.join("\n")} rows={6} className={`${inputClass} resize-y`} />
            </Field>
          </div>
        </div>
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
        <Save className="size-4" /> {pending ? "Saving…" : "Save programme"}
      </button>
    </form>
  );
}
