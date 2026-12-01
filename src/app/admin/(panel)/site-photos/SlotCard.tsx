"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { SitePhoto } from "@/lib/site-photos";
import PhotoInput from "../../_components/PhotoInput";
import { buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import type { SlotState } from "./actions";

export default function SlotCard({
  label,
  where,
  withAlt,
  photo,
  action,
}: {
  label: string;
  where: string;
  withAlt: boolean;
  photo: SitePhoto;
  action: (prev: SlotState, form: FormData) => Promise<SlotState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);

  return (
    <li className="rounded-3xl bg-white p-4 ring-1 ring-slate-200">
      <form onSubmit={onSubmit} className="flex h-full flex-col gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-navy-900">{label}</h2>
          <p className="text-sm text-slate-500">{where}</p>
        </div>
        <PhotoInput key={photo.src} current={photo} aspect="aspect-[16/10]" />
        {withAlt && (
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-navy-900">Description</span>
            <input name="alt" defaultValue={photo.alt} maxLength={200} required className={`${inputClass} text-sm`} />
          </label>
        )}
        {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
        {state.ok && !pending && (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
            <CheckCircle2 className="size-4" /> Saved
          </p>
        )}
        <button type="submit" disabled={pending} className={`${buttonClass.primary} mt-auto`}>
          {pending ? "Saving…" : "Save"}
        </button>
      </form>
    </li>
  );
}
