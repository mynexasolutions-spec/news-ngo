import { getSettings } from "@/lib/content";
import { absoluteUrl, siteName, siteUrl } from "@/lib/seo";
import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/data";

/** Structured data (schema.org) for search engines, rendered as a JSON-LD <script>. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so text from the database can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Tells search engines who runs the site: name, logo, contact and offices (from Settings). */
export async function OrganizationJsonLd() {
  const { org, offices } = await getSettings();
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "NGO",
        "@id": `${siteUrl}/#organization`,
        name: org.name,
        alternateName: [org.short, siteName],
        url: siteUrl,
        logo: absoluteUrl("/icon.png"),
        image: absoluteUrl("/og-image.png"),
        foundingDate: String(org.founded),
        email: org.email,
        sameAs: [FACEBOOK_URL, INSTAGRAM_URL],
        telephone: org.phones[0],
        founder: { "@type": "Person", name: org.chief.name, jobTitle: org.chief.designation },
        address: offices.map((o) => ({
          "@type": "PostalAddress",
          name: o.label,
          streetAddress: o.address,
          addressLocality: o.city,
          addressCountry: "IN",
        })),
        contactPoint: org.phones.map((telephone) => ({
          "@type": "ContactPoint",
          telephone,
          email: org.email,
          contactType: "customer support",
          areaServed: "IN",
          availableLanguage: ["English", "Hindi"],
        })),
      }}
    />
  );
}
