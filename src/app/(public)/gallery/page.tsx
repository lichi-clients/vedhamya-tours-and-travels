import type { Metadata } from "next";
import { getPublishedGallery, getSiteSettings } from "@/lib/data/repository";
import { GalleryGrid } from "@/components/home/gallery-grid";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Trip & Fleet Photo Gallery",
  description:
    "Browse real trip photos from Vedhamya Tours N Travels — Toyota Innova Crysta fleet, Belur Hoysala group tour, temple darshan circuits, and Kerala coast road trips.",
};

export default async function GalleryPage() {
  const [items, settings] = await Promise.all([
    getPublishedGallery(),
    getSiteSettings(),
  ]);

  return (
    <div>
      <PageHero
        eyebrow="Trip & Fleet Gallery"
        title="Real Journeys Across South India"
        subtitle="Filter by fleet, group trips, pilgrimage stops, or coastal & hill routes. Every photo is shown in its natural framing—tap any image for full view."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
        image="/media/photos/innova-crysta-fleet-hero.webp"
        imageAlt="Vedhamya Tours N Travels real fleet and journey gallery"
        focalPoint="50% 55%"
        ctaLabel="Plan Your Trip"
        ctaHref="/book"
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />

      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryGrid items={items} showFilters />
        </div>
      </div>
    </div>
  );
}
