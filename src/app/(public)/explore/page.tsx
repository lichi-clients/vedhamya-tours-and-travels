import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, MapPin } from "lucide-react";
import { getPublishedTours, getSiteSettings } from "@/lib/data/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";
import { SmartImage } from "@/components/ui/smart-image";

export const metadata: Metadata = {
  title: "Explore Karnataka & South India from Bengaluru",
  description:
    "Discover hill stations, Hoysala temples, pilgrimage shrines, and coastal getaways across Karnataka, Tamil Nadu, Kerala, and Andhra Pradesh from Bengaluru.",
};

const REGIONS = [
  {
    name: "Malnad & Coffee Hills",
    destinations: ["Coorg (Kodagu)", "Chikmagalur", "Sakleshpur"],
    bestFor: "Family vacations, misty viewpoints, coffee estate homestays",
    image: "/media/generated/coorg-hills.webp",
    imageFit: "cover" as const,
    focalPoint: "50% 50%",
    note: "Comfortable ghat-capable Toyota Innova Crysta rides with roof carrier luggage space.",
  },
  {
    name: "Hoysala & Vijayanagara Heritage",
    destinations: ["Belur", "Halebidu", "Shravanabelagola", "Hampi", "Mysuru"],
    bestFor: "Weekend heritage circuits, group family trips, student tours",
    image: "/media/photos/belur-hoysala-group-trip.webp",
    imageFit: "contain" as const,
    focalPoint: "50% 50%",
    note: "Direct access along NH-75 from Dasanapura / Nelamangala for Belur–Halebidu circuits.",
  },
  {
    name: "Sacred Temple & Pilgrimage Circuits",
    destinations: ["Tirupati – Tirumala", "Dharmasthala", "Kukke Subramanya", "Sringeri", "Horanadu"],
    bestFor: "Senior-citizen friendly family darshans & devotional group tours",
    image: "/media/generated/tirupati-temple-hills.webp",
    imageFit: "cover" as const,
    focalPoint: "50% 45%",
    note: "Calm, punctual drivers familiar with early-morning darshan schedules and temple parking.",
  },
  {
    name: "Coastal Kerala & Nilgiri Hills",
    destinations: ["Kerala Coast", "Ooty", "Coonoor", "Wayanad"],
    bestFor: "3–5 day multi-state family road trips",
    image: "/media/photos/kerala-coast-cliff-view.webp",
    imageFit: "cover" as const,
    focalPoint: "50% 50%",
    note: "Interstate highway & hill-drive expertise with transparent permit & toll guidance.",
  },
];

export default async function ExplorePage() {
  const [tours, settings] = await Promise.all([
    getPublishedTours(),
    getSiteSettings(),
  ]);

  return (
    <div>
      <PageHero
        eyebrow="Destination Guide · Karnataka & Nearby"
        title="Explore South India by Road from Bengaluru"
        subtitle={`Starting from Dasanapura, Nelamangala, or anywhere in Bengaluru, explore hill stations, UNESCO temples, pilgrimage shrines, and coastal cliffs with ${settings.businessName}.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Explore" }]}
        image="/media/generated/karnataka-landscape-banner.webp"
        imageAlt="Panoramic view of Karnataka Western Ghats hills and lake"
        ctaLabel="Plan Custom Route"
        ctaHref="/book"
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />

      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {REGIONS.map((region) => (
              <article
                key={region.name}
                className="group rounded-2xl border border-border bg-card overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full bg-muted overflow-hidden">
                  <SmartImage
                    src={region.image}
                    alt={region.name}
                    focalPoint={region.focalPoint}
                    imageFit={region.imageFit}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent z-[2]" />
                  <div className="absolute bottom-3.5 left-4 right-4 z-[3] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Compass className="h-4 w-4" />
                    <span>{region.name}</span>
                  </div>
                </div>
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {region.destinations.map((d) => (
                        <Badge key={d} variant="secondary">
                          <MapPin className="h-3 w-3 text-primary" />
                          {d}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm font-semibold text-foreground">{region.bestFor}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {region.note}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between">
                    <Link
                      href={`/book?destination=${encodeURIComponent(region.destinations[0]!)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                    >
                      Request custom quote <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <section className="rounded-3xl border border-border bg-muted/60 p-6 sm:p-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-foreground">
                  Ready-to-Customize Tour Routes
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Pick a route to view suggested day-by-day sightseeing stops.
                </p>
              </div>
              <Button asChild variant="accent">
                <Link href="/book">Plan Custom Route</Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {tours.map((t) => (
                <Link
                  key={t.id}
                  href={`/tours/${t.slug}`}
                  className="rounded-xl border border-border bg-card p-4 hover:border-primary/40 hover:shadow-sm transition-all"
                >
                  <p className="text-xs font-semibold text-accent">{t.suggestedDuration}</p>
                  <p className="text-sm font-bold text-foreground mt-1">{t.destination}</p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                    {t.region}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
