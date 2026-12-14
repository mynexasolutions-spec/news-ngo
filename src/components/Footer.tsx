import { getCurrentYear, getLanding, getProgramLinks, getSettings, getSitePhotos } from "@/lib/content";
import { DonateCTAView, FooterView } from "./landing-views";

export async function DonateCTA({ href }: { href?: string | null }) {
  const [landing, photos, { org }] = await Promise.all([getLanding(), getSitePhotos(), getSettings()]);
  return <DonateCTAView c={landing.donate} photo={photos.donate_cta} org={org} href={href} />;
}

export default async function Footer() {
  const [landing, programs, settings, year] = await Promise.all([
    getLanding(),
    getProgramLinks(),
    getSettings(),
    getCurrentYear(),
  ]);
  return <FooterView c={landing.footer} programs={programs} settings={settings} year={year} />;
}
