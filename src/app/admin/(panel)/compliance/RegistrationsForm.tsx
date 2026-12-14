"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Plus, Save, X } from "lucide-react";
import type { Registration } from "@/lib/data";
import { buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { saveRegistrations, type ComplianceState } from "./actions";

let uid = 0;
const withKeys = (rows: Registration[]) => rows.map((r) => ({ ...r, key: ++uid }));

export default function RegistrationsForm({ registrations }: { registrations: Registration[] }) {
  const [state, action, pending] = useActionState<ComplianceState, FormData>(saveRegistrations, {});
  const onSubmit = useKeepValuesSubmit(action);
  const [regs, setRegs] = useState(() => withKeys(registrations));

  return (
    <form onSubmit={onSubmit} className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
      <h2 className="font-display text-lg font-bold text-navy-900">Legal &amp; registration</h2>
      <p className="mt-1 text-sm text-slate-500">
        The cards on the Compliance, About and Donate pages. Keep the names “PAN”, “80G”, “12A” and “CSR-1” as they are:
        receipts and the donate page look them up by name.
      </p>
      <ul className="mt-5 space-y-3">
        {regs.map((r) => (
          <li key={r.key} className="flex gap-2 rounded-2xl bg-slate-50 p-3">
            <div className="grid flex-1 gap-2 sm:grid-cols-3">
              <input name="reg_title" defaultValue={r.title} placeholder="Name, e.g. 80G" aria-label="Registration name" className={inputClass} />
              <input name="reg_sub" defaultValue={r.sub} placeholder="Detail, e.g. Income Tax Act" aria-label="Detail" className={inputClass} />
              <input name="reg_value" defaultValue={r.value} placeholder="Number" aria-label="Number" className={`${inputClass} font-mono`} />
            </div>
            <button
              type="button"
              onClick={() => setRegs((l) => l.filter((x) => x.key !== r.key))}
              className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600"
              aria-label="Remove registration"
            >
              <X className="size-5" />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setRegs((l) => [...l, ...withKeys([{ title: "", sub: "", value: "" }])])}
        className={`${buttonClass.secondary} mt-3`}
      >
        <Plus className="size-4" /> Add registration
      </button>

      {state.error && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-5 py-3.5 font-semibold text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && !pending && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-2xl bg-green-50 px-5 py-3.5 font-semibold text-green-800">
          <CheckCircle2 className="size-5" /> Saved. The website is updated.
        </p>
      )}
      <div className="mt-5">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          <Save className="size-4" /> {pending ? "Saving…" : "Save registrations"}
        </button>
      </div>
    </form>
  );
}
