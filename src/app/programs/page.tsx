import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import { ProgramDetails, ProgramsGrid } from "@/components/Programs";
import { DonateCTA } from "@/components/Footer";
import { photos } from "@/lib/data";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Our Programmes | NEWS NGO",
  "Skills development & livelihood, women empowerment, remedial education, health & hygiene and environmental conservation programmes run by NEWS NGO in Delhi NCR.",
  "/programs",
);

export default function ProgramsPage() {
  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Our Programmes" crumbs={[{ label: "Programs" }]} image={photos.skills3}>
          Five focused programmes that reach children, youth, women and whole communities across
          Delhi NCR and beyond.
        </PageBanner>
        <ProgramsGrid heading={false} />
        <ProgramDetails />
        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
