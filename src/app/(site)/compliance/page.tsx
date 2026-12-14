import type { Metadata } from "next";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import { Legal } from "@/components/Partners";
import { DonateCTA } from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import { SectionHeading } from "@/components/ui";
import { getComplianceDocs, getSitePhotos } from "@/lib/content";

export const metadata: Metadata = pageMeta(
  "Policy & Compliance | NEWS NGO",
  "Legal registrations, certificates and policies of Nice Education Welfare Society (NEWS NGO).",
  "/compliance",
);

export default async function CompliancePage() {
  const [photos, docs] = await Promise.all([getSitePhotos(), getComplianceDocs()]);
  const certificates = docs.filter((d) => d.kind === "certificate" && d.photo);
  const policies = docs.filter((d) => d.kind === "policy");

  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Policy & Compliance" crumbs={[{ label: "Policy & Compliance" }]} image={photos.banner_about}>
          Our registrations, certificates and the policies we work by.
        </PageBanner>
        <Legal />

        {certificates.length > 0 && (
          <section className="py-14 sm:py-20">
            <div className="container-x">
              <SectionHeading eyebrow="Verified" title="Our" highlight="Certificates" subtitle="Select a certificate to see it in full." />
              <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {certificates.map((d) => (
                  <li key={d.id} className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100" data-reveal>
                    <a href={d.photo!.src} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/3] bg-slate-50">
                      <Image src={d.photo!} alt={d.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-contain p-3" />
                    </a>
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold text-navy-900">{d.title}</h3>
                      {d.details && <p className="mt-1.5 text-base leading-relaxed text-ink">{d.details}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {policies.length > 0 && (
          <section className="bg-slate-50 py-14 sm:py-20">
            <div className="container-x">
              <SectionHeading eyebrow="How we work" title="Our" highlight="Policies" subtitle="Open a policy to read it." />
              <div className="mx-auto mt-12 max-w-3xl space-y-3">
                {policies.map((d) => (
                  <details key={d.id} className="group rounded-2xl bg-white ring-1 ring-slate-200">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-display text-lg font-bold text-navy-900 [&::-webkit-details-marker]:hidden">
                      {d.title}
                      <ChevronDown className="size-5 shrink-0 text-brand-orange transition group-open:rotate-180" />
                    </summary>
                    <p className="border-t border-slate-100 p-5 text-base leading-relaxed whitespace-pre-line text-ink">{d.details}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
