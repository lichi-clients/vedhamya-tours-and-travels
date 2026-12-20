import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Luggage, MessageCircle, Phone, Snowflake } from "lucide-react";
import {
  getPublishedVehicleBySlug,
  getPublishedVehicles,
  getSiteSettings,
} from "@/lib/data/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";
import { SmartImage } from "@/components/ui/smart-image";
import { buildTelHref, buildWhatsAppHref } from "@/lib/utils";

export async function generateStaticParams() {
  const vehicles = await getPublishedVehicles();
  return vehicles.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getPublishedVehicleBySlug(slug);
  if (!vehicle) return { title: "Vehicle Not Found" };
  return {
    title: `${vehicle.name} Rental in Bengaluru`,
    description: vehicle.tagline,
  };
}

function DetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-64 bg-[#0b2f30]/90" />
      <div className="mx-auto max-w-6xl px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 aspect-[16/10] rounded-2xl bg-muted" />
        <div className="lg:col-span-6 space-y-4">
          <div className="h-8 w-56 rounded-lg bg-muted" />
          <div className="h-24 rounded-xl bg-muted/70" />
        </div>
      </div>
    </div>
  );
}

async function VehicleDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [vehicle, settings] = await Promise.all([
    getPublishedVehicleBySlug(slug),
    getSiteSettings(),
  ]);

  if (!vehicle) notFound();

  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    `Namaste Vedhamya Tours N Travels, I would like a quote for ${vehicle.name}.`
  );

  return (
    <div>
      <PageHero
        eyebrow={vehicle.category}
        title={vehicle.name}
        subtitle={vehicle.tagline}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Fleet", href: "/fleet" },
          { label: vehicle.name },
        ]}
        image={vehicle.image}
        imageAlt={vehicle.name}
        focalPoint={vehicle.focalPoint || "50% 58%"}
        imageFit={vehicle.imageFit || "cover"}
      />

      <div className="py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            href="/fleet"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Fleet
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-border bg-card shadow-md">
                <div className="relative aspect-[16/10] w-full">
                  <SmartImage
                    src={vehicle.image}
                    alt={vehicle.name}
                    focalPoint={vehicle.focalPoint || "50% 58%"}
                    imageFit={vehicle.imageFit || "cover"}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
              </div>
              {(vehicle.images?.length ?? 0) > 0 ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {vehicle.images!.map((extraSrc, idx) => (
                    <div
                      key={`${extraSrc}-${idx}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      <SmartImage
                        src={extraSrc}
                        alt={`${vehicle.name} view ${idx + 2}`}
                        sizes="(max-width: 1024px) 33vw, 18vw"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap gap-2">
                <Badge>{vehicle.category}</Badge>
                <Badge variant="accent">{vehicle.fareLabel || "Call for fare"}</Badge>
              </div>

              <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                {vehicle.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-card p-3.5 flex items-center gap-3">
                  <Snowflake className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Climate Control</p>
                    <p className="text-sm font-bold">{vehicle.acType}</p>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-3.5 flex items-center gap-3">
                  <Luggage className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Luggage Space</p>
                    <p className="text-sm font-bold">
                      {vehicle.luggageNote || "Outstation luggage friendly"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Highlights &amp; Comfort
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {vehicle.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {vehicle.idealFor.length > 0 ? (
                <div className="space-y-2">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Ideal For
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {vehicle.idealFor.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="pt-2 flex flex-wrap gap-3">
                <Button asChild variant="accent" size="lg" className="flex-1 min-w-[170px]">
                  <Link href={`/book?vehicle=${encodeURIComponent(vehicle.name)}`}>
                    Get a Quote for {vehicle.name}
                  </Link>
                </Button>
                <Button asChild variant="whatsapp" size="lg">
                  <a href={waHref} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg">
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
    </div>
  );
}

export default function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <VehicleDetailContent params={params} />
    </Suspense>
  );
}
