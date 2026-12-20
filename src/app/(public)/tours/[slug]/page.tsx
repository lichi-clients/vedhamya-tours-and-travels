import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  XCircle,
} from "lucide-react";
import {
  getPublishedTourBySlug,
  getPublishedTours,
  getSiteSettings,
} from "@/lib/data/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";
import { SmartImage } from "@/components/ui/smart-image";
import { buildTelHref, buildWhatsAppHref } from "@/lib/utils";

export async function generateStaticParams() {
  const tours = await getPublishedTours();
  return tours.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getPublishedTourBySlug(slug);
  if (!tour) return { title: "Tour Not Found" };
  return {
    title: `${tour.title} from Bengaluru`,
    description: tour.summary,
  };
}

function TourDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-64 bg-[#0b2f30]/90" />
      <div className="mx-auto max-w-6xl px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 aspect-[4/3] rounded-2xl bg-muted" />
        <div className="lg:col-span-5 h-80 rounded-3xl bg-muted/70" />
      </div>
    </div>
  );
}

async function TourDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [tour, settings] = await Promise.all([
    getPublishedTourBySlug(slug),
    getSiteSettings(),
  ]);

  if (!tour) notFound();

  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    `Namaste Vedhamya Tours N Travels, please share a quote for "${tour.title}" from Bengaluru.`
  );

  return (
    <div>
      <PageHero
        eyebrow={`${tour.region} · ${tour.suggestedDuration}`}
        title={tour.title}
        subtitle={tour.summary}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Tours", href: "/tours" },
          { label: tour.destination },
        ]}
        image={tour.image}
        imageAlt={tour.title}
        focalPoint={tour.focalPoint || "50% 45%"}
        imageFit={tour.imageFit || "cover"}
      />

      <div className="py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
          <Link
            href="/tours"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Tours
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-md">
                <SmartImage
                  src={tour.image}
                  alt={tour.title}
                  focalPoint={tour.focalPoint || "50% 45%"}
                  imageFit={tour.imageFit || "cover"}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge>{tour.region}</Badge>
                <Badge variant="secondary" className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {tour.suggestedDuration}
                </Badge>
                <Badge variant="accent">{tour.fareLabel || "Get a quote"}</Badge>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
                <h2 className="text-lg font-bold text-foreground">Key Highlights</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {tour.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {tour.itinerary.length > 0 ? (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-foreground">
                    Suggested Itinerary (Customizable)
                  </h2>
                  <div className="space-y-3">
                    {tour.itinerary.map((day) => (
                      <div
                        key={`${day.day}-${day.title}`}
                        className="rounded-2xl border border-border bg-card p-5 space-y-1.5"
                      >
                        <p className="text-xs font-bold uppercase tracking-wider text-accent">
                          {day.day}
                        </p>
                        <h3 className="text-base font-bold text-foreground">{day.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {day.details}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                  <h2 className="text-base font-bold text-foreground">What&apos;s Included</h2>
                  <ul className="space-y-2">
                    {tour.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                  <h2 className="text-base font-bold text-foreground">
                    Excluded / Clarified on Quote
                  </h2>
                  <ul className="space-y-2">
                    {tour.exclusions.map((exc) => (
                      <li
                        key={exc}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <XCircle className="h-4 w-4 text-muted-foreground/70 shrink-0 mt-0.5" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Sticky Quote Box */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-lg space-y-5">
              <div className="space-y-1.5 pb-4 border-b border-border">
                <p className="text-xs font-bold uppercase tracking-wider text-accent">
                  Custom Tour Quote
                </p>
                <h2 className="text-2xl font-extrabold text-foreground">
                  Plan Your {tour.destination} Trip
                </h2>
                <p className="text-sm text-muted-foreground">
                  Departing from Bengaluru / Dasanapura · {tour.suggestedDuration}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Vehicle Options
                </p>
                <div className="flex flex-wrap gap-2">
                  {tour.vehicleOptions.map((opt) => (
                    <Badge key={opt} variant="secondary">
                      {opt}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-secondary/70 p-4 text-xs text-muted-foreground flex items-start gap-2.5">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Fares depend on travel dates, total days, and vehicle type. Request a
                  quote and {settings.contactPerson} will share a transparent breakdown.
                </span>
              </div>

              <div className="space-y-3">
                <Button asChild variant="accent" size="lg" className="w-full">
                  <Link
                    href={`/book?destination=${encodeURIComponent(tour.destination)}&tripType=Tour+Package`}
                  >
                    Request Quote for This Tour
                  </Link>
                </Button>
                <Button asChild variant="whatsapp" size="lg" className="w-full">
                  <a href={waHref} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp for Itinerary &amp; Fare
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full">
                  <a href={telHref}>
                    <Phone className="h-4 w-4" />
                    Call {settings.phone}
                  </a>
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<TourDetailSkeleton />}>
      <TourDetailContent params={params} />
    </Suspense>
  );
}
