import type { Metadata } from "next";
import { Handshake, HeartHandshake } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import Contact from "@/components/Contact";
import { DonateCTA } from "@/components/Footer";
import { getSettings, getSitePhotos } from "@/lib/content";
import PartnerContact from "@/components/PartnerContact";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Support Us | NEWS NGO",
  "Contact Nice Education Welfare Society (NEWS NGO): offices in Sangam Vihar (New Delhi), Faridabad and Aligarh. Call +91-9136516574 or email connect@newsngo.org.",
  "/support-us",
);

export default async function SupportUsPage() {
  const [photos, { org, whatsappNumber }] = await Promise.all([getSitePhotos(), getSettings()]);
  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Support Us" crumbs={[{ label: "Support Us" }]} image={photos.banner_contact}>
          Want to volunteer, partner with us, enrol in a course or support our work? Call, WhatsApp
          or send us a message.
        </PageBanner>
        <section className="pt-16 sm:pt-20">
          <div className="container-x grid gap-6 sm:grid-cols-2">
            <div className="flex gap-4 rounded-2xl bg-white p-6 shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100" data-reveal>
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-blue-soft text-brand-blue">
                <Handshake className="size-6" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-navy-900">CSR Partners &amp; Institutions</h2>
                <p className="mt-1.5 text-base leading-relaxed text-ink">
                  For collaboration and institutional partnerships.
                </p>
                <div className="mt-4">
                  <PartnerContact email={org.email} phones={org.phones} whatsappNumber={whatsappNumber} orgShort={org.short} />
                </div>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl bg-white p-6 shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100" data-reveal>
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-orange-soft text-brand-orange">
                <HeartHandshake className="size-6" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-navy-900">Volunteers</h2>
                <p className="mt-1.5 text-base leading-relaxed text-ink">
                  For people who want to join us as a volunteer.
                </p>
                <div className="mt-4">
                  <PartnerContact
                    email={org.email}
                    phones={org.phones}
                    whatsappNumber={whatsappNumber}
                    orgShort={org.short}
                    purpose="volunteer"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        <Contact heading={false} />
        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
