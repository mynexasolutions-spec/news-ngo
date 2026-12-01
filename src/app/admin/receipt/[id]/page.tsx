import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/ui";
import { requireAdmin } from "@/lib/server/auth";
import { getDonation, getProgramOptions, programLabeler } from "@/lib/server/donations";
import { getSettings } from "@/lib/content";
import { CASH_80G_LIMIT, amountInWords, formatDate, formatINR } from "@/lib/donations";
import PrintButton from "./PrintButton";

export const metadata: Metadata = {
  title: "Donation Receipt | NEWS NGO",
  robots: { index: false, follow: false },
};

export default function ReceiptPage({ params }: PageProps<"/admin/receipt/[id]">) {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 print:bg-white print:p-0">
      <Suspense fallback={<p className="text-center text-slate-500">Loading receipt…</p>}>
        <Receipt params={params} />
      </Suspense>
    </main>
  );
}

async function Receipt({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const [d, options, { org, offices, registrations }] = await Promise.all([
    Number.isInteger(id) && id > 0 ? getDonation(id) : null,
    getProgramOptions(),
    getSettings(),
  ]);
  if (!d) notFound();
  const programLabel = programLabeler(options);
  const reg = (title: string) => registrations.find((r) => r.title === title)?.value ?? "";

  const cashOverLimit = d.mode === "Cash" && d.amount > CASH_80G_LIMIT;
  const rows: [string, string | null][] = [
    ["Received from", d.donor_name],
    ["Address", d.address],
    ["PAN of donor", d.pan],
    ["Phone / Email", [d.phone, d.email].filter(Boolean).join(" · ") || null],
    ["Amount", `${formatINR(d.amount)} (${amountInWords(d.amount)})`],
    ["Mode of payment", d.reference_no ? `${d.mode} · Ref. ${d.reference_no}` : d.mode],
    ["Towards", programLabel(d.program)],
  ];

  return (
    <>
      <div className="mx-auto mb-4 flex max-w-3xl justify-end print:hidden">
        <PrintButton />
      </div>

      <article className="mx-auto max-w-3xl bg-white p-8 shadow-lg ring-1 ring-slate-200 sm:p-12 print:max-w-none print:p-0 print:shadow-none print:ring-0">
        <header className="flex flex-col gap-6 border-b-4 border-brand-orange pb-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo className="max-h-16" />
          <div className="text-sm text-slate-600 sm:text-right">
            <p className="font-display text-lg font-bold text-navy-900">{org.name}</p>
            <p>{offices[0]?.address}</p>
            <p>
              {org.phones.join(", ")} · {org.email}
            </p>
          </div>
        </header>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="font-display text-2xl font-bold text-navy-900">Donation Receipt</h1>
          <div className="text-sm sm:text-right">
            <p>
              <span className="text-slate-500">Receipt No. </span>
              <strong className="font-mono">{d.receipt_no}</strong>
            </p>
            <p>
              <span className="text-slate-500">Date </span>
              <strong>{formatDate(d.donated_on)}</strong>
            </p>
          </div>
        </div>

        <table className="mt-6 w-full text-left text-sm">
          <tbody className="divide-y divide-slate-200 border-y border-slate-200">
            {rows
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <tr key={label}>
                  <th className="w-44 py-3 pr-4 align-top font-semibold text-slate-500">{label}</th>
                  <td className="py-3 font-medium text-navy-900">{value}</td>
                </tr>
              ))}
          </tbody>
        </table>

        <section className="mt-6 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 print:bg-transparent print:p-0">
          {cashOverLimit ? (
            <p>
              <strong>Note:</strong> This donation was received in cash above ₹{CASH_80G_LIMIT.toLocaleString("en-IN")}{" "}
              and is therefore not eligible for deduction under Section 80G of the Income Tax Act, 1961.
            </p>
          ) : (
            <p>
              Donations to {org.name} are eligible for deduction under Section 80G of the Income Tax Act, 1961.
            </p>
          )}
          <p className="mt-2">
            PAN: <strong>{reg("PAN")}</strong> · 80G: <strong>{reg("80G")}</strong> · 12A: <strong>{reg("12A")}</strong>
          </p>
        </section>

        <footer className="mt-14 flex items-end justify-between gap-6 text-sm">
          <p className="text-slate-500">Thank you for supporting our work.</p>
          <div className="text-center">
            <div className="h-12 w-48 border-b border-slate-400" />
            <p className="mt-2 font-semibold text-navy-900">Authorised Signatory</p>
            <p className="text-slate-500">{org.short}</p>
          </div>
        </footer>
      </article>
    </>
  );
}
