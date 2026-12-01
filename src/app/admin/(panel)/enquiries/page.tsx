import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { ENQUIRY_PAGE_SIZE, enquiryCounts, listEnquiries, parseEnquiryFilters } from "@/lib/server/enquiries";
import { ENQUIRY_STATUSES, ENQUIRY_TOPICS } from "@/lib/enquiries";
import PageHeader from "../../_components/PageHeader";
import { buttonClass, inputClass } from "../../_components/form";
import EnquiryCard from "./EnquiryCard";

const received = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireAdmin();
  const f = parseEnquiryFilters(await searchParams);
  const [{ rows, count }, counts] = await Promise.all([listEnquiries(f), enquiryCounts()]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const pages = Math.max(1, Math.ceil(count / ENQUIRY_PAGE_SIZE));

  const href = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ status: f.status, topic: f.topic, ...patch })) if (v) p.set(k, String(v));
    const s = p.toString();
    return `/admin/enquiries${s ? `?${s}` : ""}`;
  };
  const chip = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
      on ? "bg-navy-900 text-white" : "bg-white text-navy-900 ring-1 ring-slate-200 hover:ring-navy-900"
    }`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Enquiries"
        subtitle="Messages from the contact form on the website. Mark each one once your team has replied."
      />

      <div className="flex flex-wrap items-center gap-2">
        <Link href={href({ status: undefined, page: undefined })} className={chip(!f.status)}>
          All ({total})
        </Link>
        {ENQUIRY_STATUSES.map((s) => (
          <Link key={s} href={href({ status: s, page: undefined })} className={chip(f.status === s)}>
            {s} ({counts[s]})
          </Link>
        ))}
        <form method="get" className="ml-auto flex gap-2">
          {f.status && <input type="hidden" name="status" value={f.status} />}
          <select name="topic" defaultValue={f.topic ?? ""} aria-label="Topic" className={`${inputClass} py-2 text-sm`}>
            <option value="">All topics</option>
            {ENQUIRY_TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <button type="submit" className={buttonClass.secondary}>
            Filter
          </button>
        </form>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-3xl bg-white px-6 py-14 text-center text-slate-600 ring-1 ring-slate-200">
          {total === 0 ? "No messages yet. They will appear here when someone uses the contact form." : "Nothing matches these filters."}
        </p>
      ) : (
        <ul className="space-y-4">
          {rows.map((e) => (
            <EnquiryCard key={e.id} enquiry={e} received={received(e.created_at)} />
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
