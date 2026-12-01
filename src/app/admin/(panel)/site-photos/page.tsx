import { requireAdmin } from "@/lib/server/auth";
import { getSitePhotos } from "@/lib/content";
import { SITE_PHOTO_SLOTS, SLOT_KEYS } from "@/lib/site-photos";
import PageHeader from "../../_components/PageHeader";
import SlotCard from "./SlotCard";
import { saveSitePhoto } from "./actions";

export default async function SitePhotosPage() {
  await requireAdmin();
  const photos = await getSitePhotos();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Site Photos"
        subtitle="Photos in fixed places on the website. Click a photo to choose a new one, then Save. Wide (landscape) photos work best."
      />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SLOT_KEYS.map((slot) => {
          const def = SITE_PHOTO_SLOTS[slot];
          return (
            <SlotCard
              key={slot}
              label={def.label}
              where={def.where}
              withAlt={def.alt}
              photo={photos[slot]}
              action={saveSitePhoto.bind(null, slot)}
            />
          );
        })}
      </ul>
    </div>
  );
}
