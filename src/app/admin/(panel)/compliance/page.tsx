import { requireAdmin } from "@/lib/server/auth";
import { getComplianceDocs, getSettings } from "@/lib/content";
import type { ComplianceKind } from "@/lib/data";
import PageHeader from "../../_components/PageHeader";
import RegistrationsForm from "./RegistrationsForm";
import { AddDocForm, DocRow } from "./DocForms";

const SECTIONS: { kind: ComplianceKind; title: string; hint: string }[] = [
  {
    kind: "certificate",
    title: "Certificates",
    hint: "JPG, PNG or WEBP images, visible to everyone. Hide signatures, personal IDs or bank details before uploading.",
  },
  { kind: "policy", title: "Policies", hint: "Leave an empty line between paragraphs." },
];

export default async function ComplianceAdminPage() {
  await requireAdmin();
  const [{ registrations }, docs] = await Promise.all([getSettings(), getComplianceDocs()]);

  return (
    <div className="space-y-8">
      <PageHeader title="Policy & Compliance" subtitle="Everything on the public /compliance page." />
      {/* Remount after a save so the rows start from the saved data. */}
      <RegistrationsForm key={JSON.stringify(registrations)} registrations={registrations} />
      {SECTIONS.map(({ kind, title, hint }) => {
        const items = docs.filter((d) => d.kind === kind);
        return (
          <section key={kind} className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
            <h2 className="font-display text-lg font-bold text-navy-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{hint}</p>
            {items.length > 0 && (
              <ul className="mt-5 space-y-3">
                {items.map((d, i) => (
                  <DocRow key={d.id} doc={d} first={i === 0} last={i === items.length - 1} />
                ))}
              </ul>
            )}
            <div className="mt-5">
              <AddDocForm kind={kind} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
