import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { getDonation, getProgramOptions } from "@/lib/server/donations";
import PageHeader from "../../../_components/PageHeader";
import { buttonClass } from "../../../_components/form";
import DonationForm from "../DonationForm";
import DeleteDonation from "../DeleteDonation";
import { deleteDonation, saveDonation } from "../actions";

export default async function EditDonationPage({ params }: PageProps<"/admin/donations/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const [d, programOptions] = await Promise.all([getDonation(id), getProgramOptions()]);
  if (!d) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title={`Edit ${d.receipt_no}`}
        subtitle="The receipt number stays the same when you edit."
        actions={
          <Link href={`/admin/receipt/${d.id}`} target="_blank" className={buttonClass.secondary}>
            <Printer className="size-4" /> 80G receipt
          </Link>
        }
      />
      <DonationForm
        action={saveDonation.bind(null, d.id)}
        programs={programOptions}
        hasProof={!!d.proof_file_path}
        proofHref={`/admin/donations/${d.id}/proof`}
        initial={{
          donor_name: d.donor_name,
          phone: d.phone ?? "",
          email: d.email ?? "",
          pan: d.pan ?? "",
          address: d.address ?? "",
          amount: String(d.amount),
          donated_on: d.donated_on,
          mode: d.mode,
          reference_no: d.reference_no ?? "",
          program: d.program,
          notes: d.notes ?? "",
        }}
      />
      <div className="rounded-3xl border border-red-100 bg-white p-5 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Delete this donation</h2>
        <p className="mt-1 text-sm text-slate-600">
          Use this only for a wrong entry. Receipt number {d.receipt_no} will not be reused.
        </p>
        <div className="mt-4">
          <DeleteDonation action={deleteDonation.bind(null, d.id)} receiptNo={d.receipt_no} />
        </div>
      </div>
    </div>
  );
}

