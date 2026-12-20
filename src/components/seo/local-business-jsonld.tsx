import type { SiteSettings } from "@/lib/types";

export function LocalBusinessJsonLd({ settings }: { settings: SiteSettings }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vedhamyatravels.vercel.app";

  const schema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: settings.businessName,
    description: settings.seoDescription,
    url: siteUrl,
    telephone: `+91${settings.phone.replace(/\D/g, "").slice(-10)}`,
    image: settings.heroImage.startsWith("http")
      ? settings.heroImage
      : `${siteUrl}${settings.heroImage}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "19 Huskur and Huskur Post, Hobli North, Dasanapura",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "562162",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: settings.mapLat,
      longitude: settings.mapLng,
    },
    hasMap: settings.googleMapsUrl,
    areaServed: [
      "Bengaluru",
      "Dasanapura",
      "Nelamangala",
      "Karnataka",
      "South India",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
