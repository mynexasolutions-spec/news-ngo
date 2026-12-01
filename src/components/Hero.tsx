import { getLanding, getSettings, getSitePhotos } from "@/lib/content";
import { HeroView } from "./landing-views";

export default async function Hero() {
  const [landing, photos, { org }] = await Promise.all([getLanding(), getSitePhotos(), getSettings()]);
  return <HeroView c={landing.hero} photo={photos.hero} org={org} />;
}
