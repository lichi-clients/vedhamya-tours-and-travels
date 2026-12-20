import type { Metadata } from "next";
import { getPublishedServices, getSiteSettings } from "@/lib/data/repository";
import { ServiceCard } from "@/components/cards/service-card";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Transport & Travel Services in Bengaluru",
  description:
    "Local & outstation taxis, customized South India tour packages, airport transfers, temple pilgrimages, family group travel, corporate outings, and wedding transport.",
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([
    getPublishedServices(),
    getSiteSettings(),
  ]);

  return (
    <div>
      <PageHero
        eyebrow="Services · Dasanapura & Bengaluru"
        title="Private Bus, Cab & Tour Travel Services"
        subtitle="From early-morning Kempegowda Airport pickups to multi-day temple yatras and family vacations, choose the service that fits your journey."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
        image="/media/generated/highway-roadtrip-banner.webp"
        imageAlt="Tree-lined South Indian scenic highway at golden hour"
        ctaLabel="Get a Quote"
        ctaHref="/book"
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />

      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
