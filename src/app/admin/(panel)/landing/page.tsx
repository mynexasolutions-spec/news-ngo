import { getLanding } from "@/lib/content";
import { requireAdmin } from "@/lib/server/auth";
import PageHeader from "../../_components/PageHeader";
import LandingEditor from "./LandingEditor";

export default async function LandingPage() {
  await requireAdmin();
  const saved = await getLanding();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Landing Page"
        subtitle="Edit the texts of the home page, section by section. Photos are changed in “Site Photos”, programme details in “Programs”."
      />
      <LandingEditor saved={saved} />
    </div>
  );
}
