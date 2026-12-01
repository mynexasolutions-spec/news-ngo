import { requireAdmin } from "@/lib/server/auth";
import { getPartners } from "@/lib/content";
import PageHeader from "../../_components/PageHeader";
import AddPhotoForm from "../../_components/AddPhotoForm";
import { Field, inputClass } from "../../_components/form";
import PartnerRow from "./PartnerRow";
import { addPartner } from "./actions";

export default async function PartnersPage() {
  await requireAdmin();
  const partners = await getPartners();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
      <div className="space-y-6">
        <PageHeader
          title="Partners"
          subtitle="Logos in the “Our Partner Organizations” strip, in this order. The partner count on the About page updates too."
        />
        {partners.length === 0 ? (
          <p className="rounded-3xl bg-white px-6 py-14 text-center text-slate-600 ring-1 ring-slate-200">
            No partners yet. The partner strip is hidden until you add one.
          </p>
        ) : (
          <ul className="space-y-3">
            {partners.map((p, i) => (
              <PartnerRow key={p.id} partner={p} first={i === 0} last={i === partners.length - 1} />
            ))}
          </ul>
        )}
      </div>

      <aside className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 lg:sticky lg:top-10">
        <h2 className="font-display text-lg font-bold text-navy-900">Add partner</h2>
        <p className="mt-1 mb-4 text-sm text-slate-500">PNG with a transparent background looks best.</p>
        <AddPhotoForm action={addPartner} label="Add partner" keepPng fit="object-contain" aspect="aspect-[2/1]">
          <Field label="Name" required>
            <input name="name" required maxLength={120} className={inputClass} />
          </Field>
        </AddPhotoForm>
      </aside>
    </div>
  );
}
