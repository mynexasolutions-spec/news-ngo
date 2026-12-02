import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { APPLICATION_PAGE_SIZE, applicationCounts, listApplications, parseApplicationFilters } from "@/lib/server/careers";
import { APPLICATION_STATUSES } from "@/lib/careers";
import PageHeader from "../../_components/PageHeader";
import { buttonClass } from "../../_components/form";
import ApplicationCard from "./ApplicationCard";

const received = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default async function ApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  await requireAdmin();
  const f = parseApplicationFilters(await searchParams);
  const [{ rows, count }, counts] = await Promise.all([listApplications(f), applicationCounts()]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const pages = Math.max(1, Math.ceil(count / APPLICATION_PAGE_SIZE));

  const href = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ status: f.status, ...patch })) if (v) p.set(k, String(v));
    const s = p.toString();
    return `/admin/applications${s ? `?${s}` : ""}`;
  };
  const chip = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
      on ? "bg-navy-900 text-white" : "bg-white text-navy-900 ring-1 ring-slate-200 hover:ring-navy-900"
    }`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Applications"
        subtitle="Job and volunteer applications from the Careers page. Resumes open in a new tab."
        actions={
          <Link href="/admin/careers" className={buttonClass.secondary}>
            Manage openings
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Link href={href({ status: undefined, page: undefined })} className={chip(!f.status)}>
          All ({total})
        </Link>
        {APPLICATION_STATUSES.map((s) => (
          <Link key={s} href={href({ status: s, page: undefined })} className={chip(f.status === s)}>
            {s} ({counts[s]})
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-3xl bg-white px-6 py-14 text-center text-slate-600 ring-1 ring-slate-200">
          {total === 0 ? "No applications yet. They will appear here when someone applies on the Careers page." : "Nothing matches this filter."}
        </p>
      ) : (
        <ul className="space-y-4">
          {rows.map((a) => (
            <ApplicationCard key={a.id} application={a} received={received(a.created_at)} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-between text-sm" aria-label="Pages">
          <span className="text-slate-500">
            Page {f.page} of {pages}
          </span>
          <div className="flex gap-2">
            {f.page > 1 && (
              <Link href={href({ page: f.page - 1 })} className={buttonClass.secondary}>
                Previous
              </Link>
            )}
            {f.page < pages && (
              <Link href={href({ page: f.page + 1 })} className={buttonClass.secondary}>
                Next
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
