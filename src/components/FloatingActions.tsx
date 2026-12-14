import { Phone } from "lucide-react";
import { telHref } from "@/lib/data";
import { getSettings } from "@/lib/content";
import WhatsAppIcon from "@/components/WhatsAppIcon";

/** WhatsApp + Call icon buttons fixed to the bottom-right corner on every page. */
export default async function FloatingActions() {
  const { org, whatsappNumber } = await getSettings();
  const waText = encodeURIComponent(`Hello ${org.short}, I would like to know more about your work.`);

  const base =
    "relative grid size-14 place-items-center rounded-full text-white shadow-xl transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4";

  return (
    <div
      className="vt-floating-actions fixed right-4 bottom-4 z-40 flex flex-col gap-3 sm:right-6 sm:bottom-6"
    >
      <a
        href={telHref(org.phones[0])}
        aria-label={`Call ${org.short} at ${org.phones[0]}`}
        className={`${base} bg-brand-orange shadow-brand-orange/40 hover:bg-brand-orange-dark focus-visible:ring-brand-orange/40`}
      >
        <Phone className="size-6" />
      </a>
      <a
        href={`https://wa.me/${whatsappNumber}?text=${waText}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with ${org.short} on WhatsApp`}
        className={`${base} bg-[#25D366] shadow-[#25D366]/40 hover:bg-[#1ebe5b] focus-visible:ring-[#25D366]/40`}
      >
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30 motion-reduce:hidden" />
        <WhatsAppIcon className="relative size-7" />
      </a>
    </div>
  );
}
