import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { getAllCareers } from "@/lib/content";
import { CAREER_KINDS } from "@/lib/careers";
import PageHeader from "../../_components/PageHeader";
import { buttonClass } from "../../_components/form";
import CareerForm from "./CareerForm";

export default async function AdminCareersPage() {
  await requireAdmin();
  const careers = await getAllCareers();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="space-y-6">
        <PageHeader
          title="Careers"
          subtitle="Job and volunteer openings on the Careers page. Untick “Show on website” to hide one without deleting it."
          actions={
            <Link href="/admin/applications" className={buttonClass.secondary}>
              View applications
            </Link>
          }
        />
        {careers.length === 0 ? (
          <p className="rounded-3xl bg-white px-6 py-14 text-center text-slate-600 ring-1 ring-slate-200">
            No openings yet. The Careers page still shows a general application form.
          </p>
        ) : (
          CAREER_KINDS.map((kind) => {
            const list = careers.filter((c) => c.kind === kind);
            return list.length ? (
              <section key={kind} className="space-y-3">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  {kind === "Job" ? "Jobs" : "Volunteer roles"} ({list.length})
                </h2>
                <ul className="space-y-3">
                  {list.map((c) => (
                    <li key={c.id} className={`rounded-3xl bg-white p-5 ring-1 ring-slate-200 ${c.published ? "" : "opacity-70"}`}>
                      <CareerForm career={c} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null;
          })
        )}
      </div>

      <aside className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 lg:sticky lg:top-10">
        <h2 className="mb-4 font-display text-lg font-bold text-navy-900">Add opening</h2>
        <CareerForm />
      </aside>
    </div>
  );
}
