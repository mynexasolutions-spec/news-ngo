"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AlertTriangle, FileCheck2, Save } from "lucide-react";
import {
  CASH_80G_LIMIT,
  DONATION_MODES,
  type DonationFormValues,
  type ProgramOption,
} from "@/lib/donations";
import { Field, buttonClass, inputClass } from "../../_components/form";
import { resizeImage } from "../../_components/resize";
import type { DonationFormState } from "./actions";

const referenceHint: Record<string, string> = {
  Cash: "Optional, e.g. cash book entry number",
  UPI: "12-digit UPI reference / UTR",
  "Bank Transfer": "NEFT / IMPS / RTGS UTR number",
  Cheque: "Cheque number and bank",
  CSR: "Agreement or transaction reference",
};

export default function DonationForm({
  action,
  initial,
  programs,
  hasProof = false,
  proofHref,
}: {
  action: (prev: DonationFormState, form: FormData) => Promise<DonationFormState>;
  initial: DonationFormValues;
  programs: ProgramOption[];
  hasProof?: boolean;
  proofHref?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const v = state.values ?? initial;
  const e = state.errors ?? {};

  // Tracked only to show the cash-limit warning and the reference hint as the admin types.
  const [mode, setMode] = useState(v.mode);
  const [amount, setAmount] = useState(v.amount);
  const cashOverLimit = mode === "Cash" && Number(amount) > CASH_80G_LIMIT;

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <p role="alert" className="rounded-2xl bg-red-50 px-5 py-4 font-semibold text-red-700">
          {state.message}
        </p>
      )}

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Donation</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Amount (₹)" required error={e.amount}>
            <input
              name="amount"
              inputMode="decimal"
              required
              defaultValue={v.amount}
              onChange={(ev) => setAmount(ev.target.value.replace(/,/g, ""))}
              aria-invalid={!!e.amount}
              placeholder="5000"
              className={inputClass}
            />
          </Field>
          <Field label="Date received" required error={e.donated_on}>
            <input
              name="donated_on"
              type="date"
              required
              defaultValue={v.donated_on}
              aria-invalid={!!e.donated_on}
              className={inputClass}
            />
          </Field>
          <Field label="Payment mode" required error={e.mode}>
            <select
              name="mode"
              defaultValue={v.mode}
              onChange={(ev) => setMode(ev.target.value)}
              aria-invalid={!!e.mode}
              className={inputClass}
            >
              {DONATION_MODES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Field label="Reference number" error={e.reference_no} hint={referenceHint[mode]}>
            <input
              name="reference_no"
              defaultValue={v.reference_no}
              aria-invalid={!!e.reference_no}
              className={inputClass}
            />
          </Field>
          <Field label="Programme" error={e.program} className="sm:col-span-2">
            <select name="program" defaultValue={v.program} aria-invalid={!!e.program} className={inputClass}>
              {programs.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {cashOverLimit && (
          <p className="mt-5 flex gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
            <AlertTriangle className="size-5 shrink-0 text-amber-600" />
            <span>
              Cash donations above ₹{CASH_80G_LIMIT.toLocaleString("en-IN")} are not eligible for 80G deduction.
              The donation can still be recorded, and the receipt will say so.
            </span>
          </p>
        )}
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Donor</h2>
        <p className="mt-1 text-sm text-slate-500">PAN and address are needed for the 80G receipt and Form 10BD.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Donor name" required error={e.donor_name} className="sm:col-span-2">
            <input
              name="donor_name"
              required
              defaultValue={v.donor_name}
              aria-invalid={!!e.donor_name}
              placeholder="Full name or company name"
              className={inputClass}
            />
          </Field>
          <Field label="Phone" error={e.phone}>
            <input
              name="phone"
              type="tel"
              defaultValue={v.phone}
              aria-invalid={!!e.phone}
              placeholder="+91"
              className={inputClass}
            />
          </Field>
          <Field label="Email" error={e.email}>
            <input name="email" type="email" defaultValue={v.email} aria-invalid={!!e.email} className={inputClass} />
          </Field>
          <Field label="PAN" error={e.pan}>
            <input
              name="pan"
              defaultValue={v.pan}
              aria-invalid={!!e.pan}
              placeholder="ABCDE1234F"
              maxLength={10}
              className={`${inputClass} uppercase`}
            />
          </Field>
          <Field label="Address" error={e.address} className="sm:col-span-2">
            <textarea
              name="address"
              rows={2}
              defaultValue={v.address}
              aria-invalid={!!e.address}
              className={`${inputClass} resize-y`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Proof & notes</h2>
        <div className="mt-5 grid gap-5">
          {hasProof && proofHref && (
            <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-slate-50 px-4 py-3">
              <FileCheck2 className="size-5 text-green-600" />
              <a href={proofHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-blue">
                View current proof
              </a>
              <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" name="remove_proof" className="size-4 accent-brand-orange" /> Remove it
              </label>
            </div>
          )}
          <Field
            label={hasProof ? "Replace proof" : "Payment proof"}
            error={e.proof}
            hint="Optional. Screenshot, cheque photo or PDF, up to 4 MB. Photos are made smaller automatically. Stored privately."
          >
            <input
              name="proof"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={async (ev) => {
                // Phone photos are often 4-8 MB: shrink images before upload (PDFs are left as they are).
                const input = ev.currentTarget;
                const file = input.files?.[0];
                if (!file || !file.type.startsWith("image/")) return;
                const small = await resizeImage(file, { maxSize: 2400 });
                if (small === file) return;
                const dt = new DataTransfer();
                dt.items.add(small);
                input.files = dt.files;
              }}
              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-navy-900 file:px-4 file:py-2 file:font-semibold file:text-white"
            />
          </Field>
          <Field label="Notes" error={e.notes}>
            <textarea
              name="notes"
              rows={3}
              defaultValue={v.notes}
              aria-invalid={!!e.notes}
              placeholder="Anything the team should know"
              className={`${inputClass} resize-y`}
            />
          </Field>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          <Save className="size-4" /> {pending ? "Saving…" : "Save donation"}
        </button>
        <Link href="/admin/donations" className={buttonClass.secondary}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
