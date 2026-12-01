import { requireAdmin } from "@/lib/server/auth";
import { getProgramOptions } from "@/lib/server/donations";
import { todayIST } from "@/lib/donations";
import PageHeader from "../../../_components/PageHeader";
import DonationForm from "../DonationForm";
import { saveDonation } from "../actions";

export default async function NewDonationPage() {
  await requireAdmin();
  const programOptions = await getProgramOptions();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Add donation" subtitle="A receipt number is given automatically when you save." />
      <DonationForm
        action={saveDonation.bind(null, null)}
        programs={programOptions}
        initial={{
          donor_name: "",
          phone: "",
          email: "",
          pan: "",
          address: "",
          amount: "",
          donated_on: todayIST(),
          mode: "UPI",
          reference_no: "",
          program: "general",
          notes: "",
        }}
      />
    </div>
  );
}
