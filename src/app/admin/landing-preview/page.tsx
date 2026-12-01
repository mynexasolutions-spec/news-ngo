import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getCurrentYear,
  getGallery,
  getLanding,
  getPartners,
  getPrograms,
  getSettings,
  getSitePhotos,
} from "@/lib/content";
import { requireAdmin } from "@/lib/server/auth";
import PreviewClient from "./PreviewClient";

export const metadata: Metadata = {
  title: "Landing page preview",
  robots: { index: false, follow: false },
};

/** Loaded inside the editor on /admin/landing; not meant to be opened on its own. */
export default function LandingPreviewPage() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-sm text-slate-500">Loading preview…</p>}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  await requireAdmin();
  const [saved, photos, settings, programs, gallery, partners, year] = await Promise.all([
    getLanding(),
    getSitePhotos(),
    getSettings(),
    getPrograms(),
    getGallery(),
    getPartners(),
    getCurrentYear(),
  ]);
  return <PreviewClient saved={saved} data={{ photos, settings, programs, gallery, partners, year }} />;
}
