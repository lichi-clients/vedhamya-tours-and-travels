import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, MessageCircle, Phone } from "lucide-react";
import {
  getPublishedServiceBySlug,
  getPublishedServices,
  getSiteSettings,
} from "@/lib/data/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";
import { ServiceIcon } from "@/components/ui/service-icon";
import { SmartImage } from "@/components/ui/smart-image";
import { buildTelHref, buildWhatsAppHref } from "@/lib/utils";

export async function generateStaticParams() {
  const services = await getPublishedServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: `${service.title} | Bengaluru`,
    description: service.shortDescription,
  };
}

function ServiceDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-64 bg-[#0b2f30]/90" />
      <div className="mx-auto max-w-5xl px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 aspect-[16/10] rounded-2xl bg-muted" />
        <div className="lg:col-span-6 h-64 rounded-2xl bg-muted/70" />
      </div>
    </div>
  );
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getPublishedServiceBySlug(slug),
    getSiteSettings(),
  ]);

  if (!service) notFound();

  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    `Namaste Vedhamya Tours N Travels, I would like to enquire about ${service.title}.`
  );

  return (
    <div>
      <PageHero
        eyebrow="Vedhamya Travel Service"
        title={service.title}
        subtitle={service.shortDescription}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: service.title },
        ]}
        image={service.image}
        imageAlt={service.title}
        focalPoint={service.focalPoint || "50% 50%"}
        imageFit={service.imageFit || "cover"}
      />

      <div className="py-10 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Services
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-md">
              <SmartImage
                src={service.image}
                alt={service.title}
                focalPoint={service.focalPoint || "50% 50%"}
                imageFit={service.imageFit || "cover"}
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ServiceIcon name={service.icon} className="h-6 w-6" />
              </div>
              <p className="text-base text-muted-foreground leading-relaxed">
                {service.description}
              </p>

              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Key Features
                </h2>
                <ul className="space-y-2">
                  {service.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Suitable Vehicles
                </h2>
                <div className="flex flex-wrap gap-2">
                  {service.idealVehicles.map((v) => (
                    <Badge key={v} variant="secondary">
                      {v}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Button asChild variant="accent" size="lg">
                  <Link href="/book">Request Quote</Link>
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

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ServiceDetailSkeleton />}>
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
