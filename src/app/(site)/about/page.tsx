import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import About from "@/components/About";
import { ImpactStrip } from "@/components/Impact";
import { Legal } from "@/components/Partners";
import { DonateCTA } from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { getSitePhotos } from "@/lib/content";

export const metadata: Metadata = pageMeta(
  "About Us | NEWS NGO",
  "About Nice Education Welfare Society (NEWS): a Delhi-based registered NGO since 2015. Our vision, mission, impact and legal registrations (12A, 80G, NGO Darpan, CSR-1).",
  "/about",
);

export default async function AboutPage() {
  const photos = await getSitePhotos();
  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="About Us" crumbs={[{ label: "About" }]} image={photos.banner_about}>
          A Delhi-based registered NGO working since 2015 for education, skill development, women
          empowerment, health and the environment.
        </PageBanner>
        <About />
        <ImpactStrip />
        <div className="py-14 sm:py-20">
          <Legal />
        </div>
        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
