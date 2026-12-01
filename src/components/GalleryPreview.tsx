import { getGallery, getLanding } from "@/lib/content";
import { GalleryPreviewView, pickHomeGallery } from "./landing-views";

/** Home-page teaser: a handful of photos and a button to the full /gallery page. */
export default async function GalleryPreview() {
  const [landing, gallery] = await Promise.all([getLanding(), getGallery()]);
  return <GalleryPreviewView c={landing.gallery} photos={pickHomeGallery(gallery)} />;
}
