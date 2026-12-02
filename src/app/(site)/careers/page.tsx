import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getCareers, getSettings } from "@/lib/content";
import CareersBoard from "@/components/CareersBoard";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Careers | NEWS NGO",
  "Job and volunteer opportunities at Nice Education Welfare Society (NEWS NGO) in Delhi NCR and Aligarh. Apply online with your resume.",
  "/careers",
);

export default async function CareersPage() {
  const [careers, settings] = await Promise.all([getCareers(), getSettings()]);
  return (
    <PageTransition>
      <main>
        {/* Plain heading instead of a photo banner; the top padding clears the fixed header. */}
        <section className="bg-slate-50 pt-[72px]">
          <div className="container-x py-12 sm:py-16">
            <p className="text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">Careers</p>
            <h1 className="mt-3 max-w-3xl font-display text-3xl leading-tight font-bold text-navy-900 sm:text-5xl">
              Work <span className="text-brand-orange">with us</span>
            </h1>
            <p className="mt-4 max-w-2xl text-para text-ink">
              Join {settings.org.short} as a team member or a volunteer and help us bring education, skills and
              healthcare to communities that need them.
            </p>
          </div>
        </section>
        <CareersBoard careers={careers} whatsappNumber={settings.whatsappNumber} orgShort={settings.org.short} />
      </main>
    </PageTransition>
  );
}
