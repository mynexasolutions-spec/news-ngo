import { getLanding, getSettings } from "@/lib/content";
import { ContactView } from "./landing-views";

export default async function Contact({ heading = true }: { heading?: boolean }) {
  const [landing, settings] = await Promise.all([getLanding(), getSettings()]);
  return <ContactView c={landing.contact} settings={settings} heading={heading} />;
}
