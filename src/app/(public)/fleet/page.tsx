import type { Metadata } from "next";
import Link from "next/link";
import { Phone, MessageCircle } from "lucide-react";
import { getPublishedVehicles, getSiteSettings } from "@/lib/data/repository";
import { VehicleCard } from "@/components/cards/vehicle-card";
import { PageHero } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { buildTelHref, buildWhatsAppHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Fleet Showcase | Toyota Innova Crysta & Group Travel",
  description:
    "Explore verified vehicles at Vedhamya Tours N Travels Bengaluru — Toyota Innova Crysta (White & Grey) and group travel Tempo Travellers or buses arranged on request.",
};

export default async function FleetPage() {
  const [vehicles, settings] = await Promise.all([
    getPublishedVehicles(),
    getSiteSettings(),
  ]);

  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste, I would like to enquire about vehicle availability and fares."
  );

  return (
    <div>
      <PageHero
        eyebrow="Our Vehicles · Bengaluru"
        title="Clean, Well-Maintained Vehicles"
        subtitle={`Every vehicle is inspected for cleanliness and highway readiness before departure. Contact ${settings.contactPerson} for availability and an itemized fare quote.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Fleet" }]}
        image="/media/photos/innova-crysta-banner-wide.webp"
        imageAlt="Vedhamya Tours N Travels Toyota Innova Crysta Fleet"
        focalPoint="50% 55%"
        ctaLabel="Get a Quote"
        ctaHref="/book"
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />

      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                phone={settings.phone}
              />
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-secondary/70 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                Looking for a Sedan, Tempo Traveller, or Private AC Bus?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                In addition to our Toyota Innova Crysta fleet, we coordinate group coaches
                and other vehicle categories on request. Call or WhatsApp with your group
                size and dates for exact options.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild variant="accent">
                <Link href="/book">Request Quote</Link>
              </Button>
              <Button asChild variant="whatsapp">
                <a href={waHref} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={telHref}>
                  <Phone className="h-4 w-4" />
                  Call {settings.phone}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
