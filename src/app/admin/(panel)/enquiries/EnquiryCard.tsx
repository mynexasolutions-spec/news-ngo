"use client";

import { useActionState } from "react";
import { CheckCircle2, Mail, Phone, Trash2 } from "lucide-react";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "@/lib/enquiries";
import ActionButton from "../../_components/ActionButton";
import { buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { deleteEnquiry, updateEnquiry } from "./actions";
import WhatsAppIcon from "@/components/WhatsAppIcon";

const statusStyle: Record<EnquiryStatus, string> = {
  New: "bg-brand-orange text-white",
  Contacted: "bg-brand-blue-soft text-brand-blue",
  Closed: "bg-slate-100 text-slate-600",
};

/** WhatsApp needs the country code; assume India for 10-digit numbers. */
function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export default function EnquiryCard({ enquiry: e, received }: { enquiry: Enquiry; received: string }) {
  const [state, action, pending] = useActionState(updateEnquiry.bind(null, e.id), {});
  const onSubmit = useKeepValuesSubmit(action);
  const link = "inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-navy-900 hover:bg-slate-200";

  return (
    <li className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold text-navy-900">{e.name}</p>
          <p className="text-sm text-slate-500">
            {e.topic} · {received}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle[e.status]}`}>{e.status}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a href={`tel:${e.phone.replace(/[^+\d]/g, "")}`} className={link}>
          <Phone className="size-4" /> {e.phone}
        </a>
        <a href={`https://wa.me/${waNumber(e.phone)}`} target="_blank" rel="noopener noreferrer" className={link}>
          <WhatsAppIcon className="size-4" /> WhatsApp
        </a>
        {e.email && (
          <a href={`mailto:${e.email}?subject=${encodeURIComponent(`Re: your ${e.topic.toLowerCase()} enquiry`)}`} className={link}>
            <Mail className="size-4" /> {e.email}
          </a>
        )}
      </div>

      <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-base whitespace-pre-wrap text-ink">{e.message}</p>

      <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-[160px_1fr_auto] sm:items-start">
        <select name="status" defaultValue={e.status} aria-label="Status" className={inputClass}>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <textarea
          name="notes"
          defaultValue={e.notes ?? ""}
          rows={1}
          maxLength={2000}
          placeholder="Notes for the team, e.g. called on Monday"
          aria-label="Notes"
          className={`${inputClass} resize-y`}
        />
        <div className="flex items-center gap-1">
          <button type="submit" disabled={pending} className={buttonClass.primary}>
            {pending ? "Saving…" : "Save"}
          </button>
          <ActionButton
            action={deleteEnquiry.bind(null, e.id)}
            confirm={`Delete the enquiry from ${e.name}?`}
            label="Delete enquiry"
            className="grid size-10 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600"
          >
            <Trash2 className="size-4" />
          </ActionButton>
        </div>
        {state.error && <p className="text-sm font-medium text-red-600 sm:col-span-3">{state.error}</p>}
        {state.ok && !pending && (
          <p className="flex items-center gap-1.5 text-sm font-semibold text-green-700 sm:col-span-3">
            <CheckCircle2 className="size-4" /> Saved
          </p>
        )}
      </form>
    </li>
  );
}
