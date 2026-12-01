import Link from "next/link";
import { CheckCircle2, Download, Pencil, Plus, Printer, Search } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { PAGE_SIZE, getProgramOptions, listDonations, parseFilters, programLabeler } from "@/lib/server/donations";
import { CASH_80G_LIMIT, DONATION_MODES, financialYear, formatDate, formatINR, monthRange, todayIST } from "@/lib/donations";
import PageHeader from "../../_components/PageHeader";
import { buttonClass, inputClass } from "../../_components/form";

export default async function DonationsPage({ searchParams }: PageProps<"/admin/donations">) {
  await requireAdmin();
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const [{ rows, count, total }, programOptions] = await Promise.all([listDonations(filters), getProgramOptions()]);
  const programLabel = programLabeler(programOptions);

  const qs = (extra: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, val] of Object.entries({ ...filters, ...extra })) if (val) p.set(k, String(val));
    return p.toString();
  };
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const page = Math.min(filters.page ?? 1, pages);
  const filtered = !!(filters.q || filters.from || filters.to || filters.mode || filters.program);

  const today = todayIST();
  const fy = financialYear(today);
  const month = monthRange(today);

  const notice = (["saved", "updated", "deleted"] as const)
    .map((k) => (typeof sp[k] === "string" ? { k, receipt: sp[k] } : null))
    .find(Boolean);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Donations"
        subtitle={
          <>
            {count} donation{count === 1 ? "" : "s"} {filtered ? "match the filters" : "in total"} ·{" "}
            <strong className="text-navy-900">{formatINR(total)}</strong>
          </>
        }
        actions={
          <>
            <a href={`/admin/donations/export?${qs({ page: undefined })}`} className={buttonClass.secondary}>
              <Download className="size-4" /> Export CSV
            </a>
            <Link href="/admin/donations/new" className={buttonClass.primary}>
              <Plus className="size-4" /> Add donation
            </Link>
          </>
        }
      />

      {notice && (
        <p role="status" className="flex items-center gap-3 rounded-2xl bg-green-50 px-5 py-3.5 font-semibold text-green-800 ring-1 ring-green-200">
          <CheckCircle2 className="size-5 shrink-0" />
          {notice.k === "saved" && <>Donation saved as {notice.receipt}.</>}
          {notice.k === "updated" && <>{notice.receipt} updated.</>}
          {notice.k === "deleted" && <>{notice.receipt} deleted.</>}
        </p>
      )}

      {/* Filters: a plain GET form, so the URL holds the view and the CSV export reuses it */}
      <form method="get" className="rounded-3xl bg-white p-4 ring-1 ring-slate-200 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1.4fr_auto]">
          <label className="relative block">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              defaultValue={filters.q}
              placeholder="Name, phone, PAN, receipt or UTR"
              className={`${inputClass} pl-10`}
            />
          </label>
          <label className="block">
            <span className="sr-only">From date</span>
            <input name="from" type="date" defaultValue={filters.from} className={inputClass} aria-label="From date" />
          </label>
          <label className="block">
            <span className="sr-only">To date</span>
            <input name="to" type="date" defaultValue={filters.to} className={inputClass} aria-label="To date" />
          </label>
          <select name="mode" defaultValue={filters.mode ?? ""} className={inputClass} aria-label="Payment mode">
            <option value="">All modes</option>
            {DONATION_MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <select name="program" defaultValue={filters.program ?? ""} className={inputClass} aria-label="Programme">
            <option value="">All programmes</option>
            {programOptions.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <button type="submit" className={`${buttonClass.primary} py-3`}>
            Filter
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">Quick:</span>
          <Link href={`/admin/donations?from=${month.from}&to=${month.to}`} className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-navy-900 hover:bg-slate-200">
            This month
          </Link>
          <Link href={`/admin/donations?from=${fy.from}&to=${fy.to}`} className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-navy-900 hover:bg-slate-200">
            FY {fy.label}
          </Link>
          {filtered && (
            <Link href="/admin/donations" className="rounded-full px-3 py-1 font-semibold text-brand-orange hover:underline">
              Clear filters
            </Link>
          )}
        </div>
      </form>

      {rows.length === 0 ? (
        <div className="rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-slate-200">
          <p className="font-display text-xl font-bold text-navy-900">
            {filtered ? "No donations match these filters" : "No donations yet"}
          </p>
          <p className="mt-2 text-slate-600">
            {filtered ? "Try a wider date range or clear the filters." : "Add the first one and it will show up here."}
          </p>
          {!filtered && (
            <Link href="/admin/donations/new" className={`${buttonClass.primary} mt-6`}>
              <Plus className="size-4" /> Add donation
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">Receipt</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Donor</th>
                  <th className="px-5 py-3 font-semibold">Programme</th>
                  <th className="px-5 py-3 font-semibold">Mode</th>
                  <th className="px-5 py-3 text-right font-semibold">Amount</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold whitespace-nowrap text-navy-900">
                      {d.receipt_no}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-600">{formatDate(d.donated_on)}</td>
                    <td className="px-5 py-3.5">
                      <span className="block font-semibold text-navy-900">{d.donor_name}</span>
                      <span className="text-slate-500">{[d.phone, d.pan].filter(Boolean).join(" · ")}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{programLabel(d.program)}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-600">
                      {d.mode}
                      {d.mode === "Cash" && d.amount > CASH_80G_LIMIT && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800" title="Cash above ₹2,000 is not eligible for 80G">
                          No 80G
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold whitespace-nowrap text-navy-900 tabular-nums">
                      {formatINR(d.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Link
                          href={`/admin/receipt/${d.id}`}
                          target="_blank"
                          className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                          aria-label={`80G receipt for ${d.receipt_no}`}
                          title="80G receipt"
                        >
                          <Printer className="size-4" />
                        </Link>
                        <Link
                          href={`/admin/donations/${d.id}`}
                          className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                          aria-label={`Edit ${d.receipt_no}`}
                          title="Edit"
                        >
                          <Pencil className="size-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pages > 1 && (
            <nav className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm" aria-label="Pages">
              <span className="text-slate-500">
                Page {page} of {pages}
              </span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={`/admin/donations?${qs({ page: page - 1 })}`} className={buttonClass.secondary}>
                    Previous
                  </Link>
                )}
                {page < pages && (
                  <Link href={`/admin/donations?${qs({ page: page + 1 })}`} className={buttonClass.secondary}>
                    Next
                  </Link>
                )}
              </div>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
