"use client";

import { useActionState, useRef } from "react";
import { CheckCircle2, Trash2 } from "lucide-react";
import { CAREER_KINDS, type Career } from "@/lib/careers";
import ActionButton from "../../_components/ActionButton";
import { Field, buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { addCareer, deleteCareer, updateCareer } from "./actions";

type Result = { error?: string; ok?: boolean };

/** Edits an opening, or adds a new one when `career` is not given. */
export default function CareerForm({ career }: { career?: Career }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<Result, FormData>(
    career
      ? updateCareer.bind(null, career.id)
      : async (prev: Result, form: FormData) => {
          const res = await addCareer(prev, form);
          if (res.ok) formRef.current?.reset();
          return res;
        },
    {},
  );
  const onSubmit = useKeepValuesSubmit(action);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <Field label="Type" required>
          <select name="kind" defaultValue={career?.kind ?? "Job"} className={inputClass}>
            {CAREER_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
        <Field label="Title" required>
          <input name="title" required maxLength={120} defaultValue={career?.title} placeholder="e.g. Computer Trainer" className={inputClass} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Location">
          <input name="location" maxLength={120} defaultValue={career?.location} placeholder="e.g. Sangam Vihar, New Delhi" className={inputClass} />
        </Field>
        <Field label="Timing / type">
          <input name="commitment" maxLength={60} defaultValue={career?.commitment} placeholder="e.g. Full-time, Weekends" className={inputClass} />
        </Field>
      </div>
      <Field label="Description" hint="What the role involves and who should apply.">
        <textarea name="description" rows={4} maxLength={3000} defaultValue={career?.description} className={`${inputClass} resize-y`} />
      </Field>

      <div className="flex flex-wrap items-center gap-3">
        <label className="mr-auto flex items-center gap-2 text-sm font-semibold text-navy-900">
          <input type="checkbox" name="published" defaultChecked={career?.published ?? true} className="size-4 accent-brand-orange" />
          Show on website
        </label>
        {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
        {state.ok && !pending && (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
            <CheckCircle2 className="size-4" /> Saved
          </p>
        )}
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Saving…" : career ? "Save" : "Add opening"}
        </button>
        {career && (
          <ActionButton
            action={deleteCareer.bind(null, career.id)}
            confirm={`Delete the opening "${career.title}"? Applications already received are kept.`}
            label="Delete opening"
            className="grid size-10 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600"
          >
            <Trash2 className="size-4" />
          </ActionButton>
        )}
      </div>
    </form>
  );
}
