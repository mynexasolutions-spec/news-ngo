"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Plus, Save, X } from "lucide-react";
import type { Office, Registration, SiteSettings } from "@/lib/data";
import { Field, buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { saveOrgSettings, type OrgState } from "./org-actions";

let uid = 0;
const withKeys = <T,>(rows: T[]) => rows.map((r) => ({ ...r, key: ++uid }));

export default function OrgForm({ settings }: { settings: SiteSettings }) {
  const [state, action, pending] = useActionState<OrgState, FormData>(saveOrgSettings, {});
  const onSubmit = useKeepValuesSubmit(action);
  const [offices, setOffices] = useState(() => withKeys<Office>(settings.offices));
  const [regs, setRegs] = useState(() => withKeys<Registration>(settings.registrations));
  const { org } = settings;

  const removeBtn = "grid size-10 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600";

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Organisation</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Full name" required className="sm:col-span-2">
            <input name="name" defaultValue={org.name} required maxLength={150} className={inputClass} />
          </Field>
          <Field label="Short name" required hint="e.g. NEWS NGO">
            <input name="short" defaultValue={org.short} required maxLength={40} className={inputClass} />
          </Field>
          <Field label="Founded in (year)" required>
            <input name="founded" type="number" defaultValue={org.founded} required min={1900} className={inputClass} />
          </Field>
          <Field label="Head of organisation" required>
            <input name="chief_name" defaultValue={org.chief.name} required className={inputClass} />
          </Field>
          <Field label="Their role" required>
            <input name="chief_designation" defaultValue={org.chief.designation} required className={inputClass} />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Numbers & highlights</h2>
        <p className="mt-1 text-sm text-slate-500">
          Texts shown with the numbers on the About, Home and Donate pages. The number of programmes, offices and partners is counted automatically.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-[180px_1fr]">
          <Field label="Years of service" required hint="e.g. 10+">
            <input name="years_label" defaultValue={settings.impact.yearsLabel} required maxLength={12} className={inputClass} />
          </Field>
          <Field label="Offices line" required hint="Small text under the offices number">
            <input name="offices_note" defaultValue={settings.impact.officesNote} required maxLength={120} className={inputClass} />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Contact</h2>
        <p className="mt-1 text-sm text-slate-500">Used in the header buttons, footer, contact page, donate page and receipts.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Email" required>
            <input name="email" type="email" defaultValue={org.email} required className={inputClass} />
          </Field>
          <Field label="WhatsApp number" required hint="With country code, digits only: 919136516574">
            <input name="whatsapp" inputMode="numeric" defaultValue={settings.whatsappNumber} required className={inputClass} />
          </Field>
          <Field label="Phone numbers" required hint="One per line. The first one is used for the Call buttons." className="sm:col-span-2">
            <textarea name="phones" defaultValue={org.phones.join("\n")} rows={3} required className={`${inputClass} resize-y`} />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Offices</h2>
        <p className="mt-1 text-sm text-slate-500">The first office is shown as the registered office in the footer and on receipts.</p>
        <ul className="mt-5 space-y-3">
          {offices.map((o) => (
            <li key={o.key} className="flex gap-2 rounded-2xl bg-slate-50 p-3">
              <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_160px]">
                <input name="office_label" defaultValue={o.label} placeholder="Label, e.g. Branch Office" aria-label="Office label" className={inputClass} />
                <input name="office_city" defaultValue={o.city} placeholder="City" aria-label="City" className={inputClass} />
                <textarea name="office_address" defaultValue={o.address} placeholder="Full address" aria-label="Address" rows={2} className={`${inputClass} resize-y sm:col-span-2`} />
              </div>
              <button type="button" onClick={() => setOffices((l) => l.filter((x) => x.key !== o.key))} className={removeBtn} aria-label="Remove office">
                <X className="size-5" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setOffices((l) => [...l, ...withKeys([{ label: "", city: "", address: "" }])])} className={`${buttonClass.secondary} mt-3`}>
          <Plus className="size-4" /> Add office
        </button>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Legal & registration</h2>
        <p className="mt-1 text-sm text-slate-500">
          Shown in the Legal section. Keep the names “PAN”, “80G”, “12A” and “CSR-1” as they are: receipts and the donate page look them up by name.
        </p>
        <ul className="mt-5 space-y-3">
          {regs.map((r) => (
            <li key={r.key} className="flex gap-2 rounded-2xl bg-slate-50 p-3">
              <div className="grid flex-1 gap-2 sm:grid-cols-3">
                <input name="reg_title" defaultValue={r.title} placeholder="Name, e.g. 80G" aria-label="Registration name" className={inputClass} />
                <input name="reg_sub" defaultValue={r.sub} placeholder="Detail, e.g. Income Tax Act" aria-label="Detail" className={inputClass} />
                <input name="reg_value" defaultValue={r.value} placeholder="Number" aria-label="Number" className={`${inputClass} font-mono`} />
              </div>
              <button type="button" onClick={() => setRegs((l) => l.filter((x) => x.key !== r.key))} className={removeBtn} aria-label="Remove registration">
                <X className="size-5" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setRegs((l) => [...l, ...withKeys([{ title: "", sub: "", value: "" }])])} className={`${buttonClass.secondary} mt-3`}>
          <Plus className="size-4" /> Add registration
        </button>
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
        <Save className="size-4" /> {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}
