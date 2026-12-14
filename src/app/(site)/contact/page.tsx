import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import Contact from "@/components/Contact";
import { DonateCTA } from "@/components/Footer";
import { getSitePhotos } from "@/lib/content";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Contact Us | NEWS NGO",
  "Contact Nice Education Welfare Society (NEWS NGO): offices in Sangam Vihar (New Delhi), Faridabad and Aligarh. Call +91-9136516574 or email connect@newsngo.org.",
  "/contact",
);

export default async function ContactPage() {
  const photos = await getSitePhotos();
  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Contact Us" crumbs={[{ label: "Contact Us" }]} image={photos.banner_contact}>
          Want to volunteer, partner with us, enrol in a course or support our work? Call, WhatsApp
          or send us a message.
        </PageBanner>
        <Contact heading={false} />
        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
