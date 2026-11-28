import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import GalleryBrowser from "@/components/Gallery";
import { DonateCTA } from "@/components/Footer";
import { gallery } from "@/lib/data";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Photo Gallery | NEWS NGO",
  "Photos from NEWS NGO's skill training centres, women empowerment classes, remedial education, health camps and tree plantation drives.",
  "/gallery",
);

export default function GalleryPage() {
  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Photo Gallery" crumbs={[{ label: "Gallery" }]}>
          {gallery.length} photos from our classrooms, training labs, health camps and plantation
          drives. Pick a category to filter, or tap a photo to view it full size.
        </PageBanner>
        <GalleryBrowser />
        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
