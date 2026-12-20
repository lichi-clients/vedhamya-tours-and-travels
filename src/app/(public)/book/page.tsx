import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { CheckCircle2, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getPublishedVehicles, getSiteSettings } from "@/lib/data/repository";
import { BookPageClientForm } from "@/components/booking/book-page-client-form";
import { PageHero } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { buildTelHref, buildWhatsAppHref, formatPhoneDisplay } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Book a Cab, Innova Crysta or Tour Bus | Get a Quote",
  description:
    "Request a free fare quote from Vedhamya Tours N Travels Bengaluru. No online payment needed — instant enquiry logging and direct WhatsApp continuation.",
};

export default async function BookPage() {
  const [settings, vehicles] = await Promise.all([
    getSiteSettings(),
    getPublishedVehicles(),
  ]);

  const vehicleOptions = [
    ...vehicles.map((v) => v.name),
    "Any Suitable Vehicle",
    "Tempo Traveller / Bus (Enquire for availability)",
  ];

  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste Vedhamya Tours N Travels, I would like to book a vehicle / request a quote."
  );

  return (
    <div>
      <PageHero
        eyebrow="Enquiry & Booking Request"
        title="Request a Custom Travel Quote"
        subtitle="Share your route, dates, and group size. No advance online payment—we confirm availability and share transparent fare details directly."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Book / Get a Quote" }]}
        image="/media/generated/highway-roadtrip-banner.webp"
        imageAlt="Warm sunlit South Indian highway for outstation road trips"
      />

      <div className="relative overflow-hidden py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
        >
          <Image
            src="/media/generated/karnataka-landscape-banner.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="relative z-[1] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 rounded-3xl border border-border bg-card/96 backdrop-blur-md p-6 sm:p-9 shadow-xl">
              <div className="space-y-1.5 pb-6 mb-6 border-b border-border">
                <p className="text-xs font-bold uppercase tracking-widest text-accent">
                  Direct Quote Form
                </p>
                <h2 className="text-2xl font-extrabold text-foreground">
                  Tell Us About Your Trip
                </h2>
              </div>

              <Suspense
                fallback={
                  <div className="h-96 animate-pulse rounded-2xl bg-muted/70" />
                }
              >
                <BookPageClientForm
                  phone={settings.phone}
                  vehicleOptions={vehicleOptions}
                />
              </Suspense>
            </div>

            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl bg-primary text-primary-foreground p-6 sm:p-8 space-y-5 shadow-md">
                <h2 className="text-xl font-bold text-white">
                  Prefer Calling or WhatsApp Directly?
                </h2>
                <p className="text-sm text-primary-foreground/85 leading-relaxed">
                  Speak directly with {settings.contactPerson} for urgent Bengaluru airport
                  pickups, multi-day tour itineraries, or group Tempo Traveller / bus
                  availability.
                </p>
                <div className="space-y-3">
                  <Button asChild variant="accent" size="lg" className="w-full">
                    <a href={telHref}>
                      <Phone className="h-4 w-4" />
                      Call {formatPhoneDisplay(settings.phone)}
                    </a>
                  </Button>
                  <Button asChild variant="whatsapp" size="lg" className="w-full">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" />
                      Chat on WhatsApp
                    </a>
                  </Button>
                </div>
                <div className="pt-4 border-t border-white/15 flex items-start gap-2.5 text-xs text-primary-foreground/80">
                  <MapPin className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold">
                  <ShieldCheck className="h-5 w-5" />
                  <h2>What Happens Next?</h2>
                </div>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>Your enquiry receives a reference code and is saved for our team.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>
                      You can immediately open a prefilled WhatsApp message with one tap.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>
                      Once confirmed manually, {settings.contactPerson} assigns your vehicle
                      and shares driver contact details ahead of pickup.
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
