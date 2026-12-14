"use client";

import { useActionState } from "react";
import { CheckCircle2, FileText, Mail, Phone, Trash2 } from "lucide-react";
import { APPLICATION_STATUSES, type ApplicationStatus, type CareerApplication } from "@/lib/careers";
import ActionButton from "../../_components/ActionButton";
import { buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { deleteApplication, updateApplication } from "./actions";
import WhatsAppIcon from "@/components/WhatsAppIcon";

const statusStyle: Record<ApplicationStatus, string> = {
  New: "bg-brand-orange text-white",
  Shortlisted: "bg-brand-blue-soft text-brand-blue",
  Selected: "bg-green-100 text-green-700",
  Rejected: "bg-slate-100 text-slate-600",
};

/** WhatsApp needs the country code; assume India for 10-digit numbers. */
function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export default function ApplicationCard({ application: a, received }: { application: CareerApplication; received: string }) {
  const [state, action, pending] = useActionState(updateApplication.bind(null, a.id), {});
  const onSubmit = useKeepValuesSubmit(action);
  const link = "inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-navy-900 hover:bg-slate-200";

  return (
    <li className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-bold text-navy-900">{a.name}</p>
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-navy-900">{a.career_title}</span> · {a.kind} · {received}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle[a.status]}`}>{a.status}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {a.resume_file_path ? (
          <a href={`/admin/applications/${a.id}/resume`} target="_blank" rel="noopener noreferrer" className={`${link} bg-brand-orange-soft text-brand-orange hover:bg-brand-orange-soft`}>
            <FileText className="size-4" /> {a.resume_name ?? "Resume"}
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-1 py-1.5 text-sm text-slate-400">No resume attached</span>
        )}
        <a href={`tel:${a.phone.replace(/[^+\d]/g, "")}`} className={link}>
          <Phone className="size-4" /> {a.phone}
        </a>
        <a href={`https://wa.me/${waNumber(a.phone)}`} target="_blank" rel="noopener noreferrer" className={link}>
          <WhatsAppIcon className="size-4" /> WhatsApp
        </a>
        {a.email && (
          <a href={`mailto:${a.email}?subject=${encodeURIComponent(`Re: your application for ${a.career_title}`)}`} className={link}>
            <Mail className="size-4" /> {a.email}
          </a>
        )}
      </div>

      {a.message && <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-base whitespace-pre-wrap text-ink">{a.message}</p>}

      <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-[160px_1fr_auto] sm:items-start">
        <select name="status" defaultValue={a.status} aria-label="Status" className={inputClass}>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <textarea
          name="notes"
          defaultValue={a.notes ?? ""}
          rows={1}
          maxLength={2000}
          placeholder="Notes for the team, e.g. interview on Monday"
          aria-label="Notes"
          className={`${inputClass} resize-y`}
        />
        <div className="flex items-center gap-1">
          <button type="submit" disabled={pending} className={buttonClass.primary}>
            {pending ? "Saving…" : "Save"}
          </button>
          <ActionButton
            action={deleteApplication.bind(null, a.id)}
            confirm={`Delete the application from ${a.name}? Their resume is deleted too.`}
            label="Delete application"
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
