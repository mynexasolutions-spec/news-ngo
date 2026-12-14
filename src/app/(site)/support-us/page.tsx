import type { Metadata } from "next";
import { Handshake, HeartHandshake, Users } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import { DonateCTA } from "@/components/Footer";
import { getSettings, getSitePhotos } from "@/lib/content";
import PartnerContact from "@/components/PartnerContact";
import { NGO_PARTNER_EMAIL, VOLUNTEER_EMAIL } from "@/lib/data";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Support Us | NEWS NGO",
  "Support Nice Education Welfare Society (NEWS NGO) as a CSR partner, NGO partner or volunteer.",
  "/support-us",
);

// A card with its own `email` shows that address; the others show the organisation email from Admin → Settings.
const WAYS = [
  {
    purpose: "partner",
    title: "CSR Partners",
    text: "For collaboration and institutional partnerships.",
    icon: Handshake,
    tone: "bg-brand-blue-soft text-brand-blue",
  },
  {
    purpose: "ngo",
    title: "NGO Partners",
    email: NGO_PARTNER_EMAIL,
    text: "For NGOs who want to work with us on shared programmes.",
    icon: Users,
    tone: "bg-emerald-50 text-emerald-600",
  },
  {
    purpose: "volunteer",
    title: "Volunteers",
    email: VOLUNTEER_EMAIL,
    text: "For people who want to join us as a volunteer.",
    icon: HeartHandshake,
    tone: "bg-brand-orange-soft text-brand-orange",
  },
] as const;

export default async function SupportUsPage() {
  const [photos, { org, whatsappNumber }] = await Promise.all([getSitePhotos(), getSettings()]);
  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Support Us" crumbs={[{ label: "Support Us" }]} image={photos.banner_contact}>
          Partner with us or join as a volunteer, and help our work reach more people.
        </PageBanner>
        <section className="py-16 sm:py-24">
          <div className="container-x grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WAYS.map(({ purpose, title, text, icon: Icon, tone, ...way }) => (
              <div
                key={purpose}
                className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100 sm:last:col-span-2 lg:last:col-span-1"
                data-reveal
              >
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${tone}`}>
                  <Icon className="size-6" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="font-display text-lg font-bold text-navy-900">{title}</h2>
                  <p className="mt-1.5 text-base leading-relaxed text-ink">{text}</p>
                  {/* Pinned to the bottom so the email and button line up across cards, whatever the text length */}
                  <div className="mt-auto pt-4">
                    <PartnerContact
                      email={"email" in way ? way.email : org.email}
                      whatsappNumber={whatsappNumber}
                      orgShort={org.short}
                      purpose={purpose}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <DonateCTA href={null} />
      </main>
      </PageTransition>
    </>
  );
}
