import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { getGalleryCategories } from "@/lib/content";
import PageHeader from "../../../_components/PageHeader";
import ProgramForm from "../ProgramForm";
import { createProgram } from "../actions";

export default async function NewProgramPage() {
  await requireAdmin();
  const categories = await getGalleryCategories();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        title="Add programme"
        subtitle={
          <>
            <Link href="/admin/programs" className="text-brand-blue hover:underline">
              ← All programmes
            </Link>
            {" · "}You can add more photos right after saving.
          </>
        }
      />
      <ProgramForm categories={categories} action={createProgram} submitLabel="Add programme" />
    </div>
  );
}
