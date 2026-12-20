import type { Metadata } from "next";
import { getPublishedTours, getSiteSettings } from "@/lib/data/repository";
import { TourCard } from "@/components/cards/tour-card";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "South India Tour Packages from Bengaluru",
  description:
    "Customizable private car and group tour packages from Bengaluru to Coorg, Mysuru, Chikmagalur, Belur-Halebidu, Hampi, Ooty, Wayanad, Kerala coast, and Tirupati.",
};

export default async function ToursPage() {
  const [tours, settings] = await Promise.all([
    getPublishedTours(),
    getSiteSettings(),
  ]);

  return (
    <div>
      <PageHero
        eyebrow="Bengaluru Origin Tours"
        title="Curated Outstation & Pilgrimage Packages"
        subtitle="Every itinerary below is customizable for your family or group's pace and dates. Request a quote to receive transparent vehicle and route details directly."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Tours" }]}
        image="/media/generated/karnataka-landscape-banner.webp"
        imageAlt="Scenic view of Karnataka hills and valley lake"
        ctaLabel="Plan Custom Tour"
        ctaHref="/book?tripType=Tour+Package"
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />

      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
