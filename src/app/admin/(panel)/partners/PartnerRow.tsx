"use client";

import { useActionState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Trash2 } from "lucide-react";
import type { Partner } from "@/lib/data";
import ActionButton from "../../_components/ActionButton";
import PhotoInput from "../../_components/PhotoInput";
import { buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { deletePartner, movePartner, updatePartner } from "./actions";

const iconButton = "grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900";

export default function PartnerRow({ partner, first, last }: { partner: Partner; first: boolean; last: boolean }) {
  const [state, action, pending] = useActionState(updatePartner.bind(null, partner.id), {});
  const onSubmit = useKeepValuesSubmit(action);

  return (
    <li className="rounded-3xl bg-white p-4 ring-1 ring-slate-200">
      <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="w-full sm:w-44">
          <PhotoInput key={partner.logo.src} current={partner.logo} keepPng maxSize={800} fit="object-contain" aspect="aspect-[2/1]" />
        </div>
        <div className="flex-1 space-y-2">
          <input name="name" defaultValue={partner.name} required maxLength={120} aria-label="Name" className={inputClass} />
          {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
          {state.ok && !pending && (
            <p className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
              <CheckCircle2 className="size-4" /> Saved
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button type="submit" disabled={pending} className={`${buttonClass.primary} px-4 py-2`}>
            {pending ? "Saving…" : "Save"}
          </button>
          <ActionButton action={movePartner.bind(null, partner.id, -1)} disabled={first} label="Move up" className={iconButton}>
            <ArrowUp className="size-4" />
          </ActionButton>
          <ActionButton action={movePartner.bind(null, partner.id, 1)} disabled={last} label="Move down" className={iconButton}>
            <ArrowDown className="size-4" />
          </ActionButton>
          <ActionButton
            action={deletePartner.bind(null, partner.id)}
            confirm={`Remove ${partner.name} from the website?`}
            label="Delete partner"
            className={`${iconButton} hover:text-red-600`}
          >
            <Trash2 className="size-4" />
          </ActionButton>
        </div>
      </form>
    </li>
  );
}
