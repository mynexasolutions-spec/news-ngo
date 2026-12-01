import { getLanding, getSettings, getSitePhotos } from "@/lib/content";
import { AboutView } from "./landing-views";

export default async function About() {
  const [landing, photos, { org, impact }] = await Promise.all([getLanding(), getSitePhotos(), getSettings()]);
  return <AboutView c={landing.about} photos={photos} org={org} yearsLabel={impact.yearsLabel} />;
}
