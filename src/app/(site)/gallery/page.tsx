import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PageBanner from "@/components/PageBanner";
import GalleryBrowser from "@/components/Gallery";
import { DonateCTA } from "@/components/Footer";
import { getGallery, getGalleryCategories, getSitePhotos } from "@/lib/content";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Photo Gallery | NEWS NGO",
  "Photos from NEWS NGO's skill training centres, women empowerment classes, remedial education, health camps and tree plantation drives.",
  "/gallery",
);

export default async function GalleryPage() {
  const [gallery, photos, categories] = await Promise.all([getGallery(), getSitePhotos(), getGalleryCategories()]);
  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Photo Gallery" crumbs={[{ label: "Gallery" }]} image={photos.banner_gallery}>
          {gallery.length} photos from our classrooms, training labs, health camps and plantation
          drives. Pick a category to filter, or tap a photo to view it full size.
        </PageBanner>
        <GalleryBrowser gallery={gallery} categories={categories} />
        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
