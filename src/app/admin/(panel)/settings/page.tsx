import { requireAdmin } from "@/lib/server/auth";
import { getSettings } from "@/lib/content";
import PageHeader from "../../_components/PageHeader";
import OrgForm from "./OrgForm";
import PasswordForm from "./PasswordForm";

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Settings" subtitle={<>Signed in as {admin.email}</>} />
      {/* Remount after a save so the office/registration rows start from the saved data. */}
      <OrgForm key={JSON.stringify(settings)} settings={settings} />
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Change password</h2>
        <p className="mt-1 text-sm text-slate-500">Changing it logs out every other device.</p>
        <div className="mt-5 max-w-md">
          <PasswordForm />
        </div>
      </section>
    </div>
  );
}
