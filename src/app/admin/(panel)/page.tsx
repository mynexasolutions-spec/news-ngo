import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { donationOverview, programLabeler } from "@/lib/server/donations";
import { enquiryCounts } from "@/lib/server/enquiries";
import { getGallery } from "@/lib/content";
import { formatDate, formatINR } from "@/lib/donations";
import PageHeader from "../_components/PageHeader";
import { buttonClass } from "../_components/form";

function StatTile({ label, value, note, href }: { label: string; value: string; note: string; href?: string }) {
  const body = (
    <>
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 tabular-nums sm:text-4xl">
        {value}
      </p>
      <p className="mt-1 text-sm text-slate-500">{note}</p>
    </>
  );
  const box = "block rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-6";
  return href ? (
    <Link href={href} className={`${box} transition hover:ring-brand-orange`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

export default async function AdminHome() {
  await requireAdmin();
  const [o, enquiries, gallery] = await Promise.all([donationOverview(), enquiryCounts(), getGallery()]);
  const programLabel = programLabeler(o.programOptions);
  const monthName = new Date(`${o.month.from}T00:00:00Z`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const maxProgram = Math.max(...o.byProgram.map((p) => p.total), 1);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle="Donations, messages and website content at a glance."
        actions={
          <Link href="/admin/donations/new" className={buttonClass.primary}>
            <Plus className="size-4" /> Add donation
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label={`This month · ${monthName}`}
          value={formatINR(o.monthTotal)}
          note={`${o.monthCount} donation${o.monthCount === 1 ? "" : "s"}`}
        />
        <StatTile
          label={`Financial year ${o.fy.label}`}
          value={formatINR(o.fyTotal)}
          note={`${o.fyCount} donation${o.fyCount === 1 ? "" : "s"} since 1 April`}
        />
        <StatTile
          label="New enquiries"
          value={String(enquiries.New)}
          note={`${enquiries.Contacted} contacted, waiting to close`}
          href="/admin/enquiries?status=New"
        />
        <StatTile
          label="Gallery photos"
          value={String(gallery.length)}
          note={`${gallery.filter((g) => g.featured).length} shown on the home page`}
          href="/admin/gallery"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
          <h2 className="font-display text-lg font-bold text-navy-900">By programme · FY {o.fy.label}</h2>
          <ul className="mt-5 space-y-4">
            {o.byProgram.map((p) => (
              <li key={p.value}>
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="font-semibold text-navy-900">{p.label}</span>
                  <span className="font-semibold text-navy-900 tabular-nums">{formatINR(p.total)}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100" aria-hidden>
                  {p.total > 0 && (
                    <div
                      className="h-2 rounded-full bg-brand-orange"
                      style={{ width: `${Math.max((p.total / maxProgram) * 100, 2)}%` }}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-900">Latest entries</h2>
            <Link href="/admin/donations" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-orange hover:underline">
              All donations <ArrowRight className="size-4" />
            </Link>
          </div>
          {o.recent.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-slate-50 px-5 py-10 text-center text-slate-600">
              No donations recorded yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {o.recent.map((d) => (
                <li key={d.id}>
                  <Link href={`/admin/donations/${d.id}`} className="flex items-center justify-between gap-4 py-3 hover:bg-slate-50/70">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-navy-900">{d.donor_name}</span>
                      <span className="text-sm text-slate-500">
                        {formatDate(d.donated_on)} · {d.mode} · {programLabel(d.program)}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold text-navy-900 tabular-nums">{formatINR(d.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
