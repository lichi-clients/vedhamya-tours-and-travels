import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
} from "lucide-react";
import {
  getPublishedGallery,
  getPublishedServices,
  getPublishedTestimonials,
  getPublishedTours,
  getPublishedVehicles,
  getSiteSettings,
} from "@/lib/data/repository";
import {
  BlurFade,
  SplitHeadline,
} from "@/components/effects/motion-primitives";
import { EnquiryForm } from "@/components/booking/enquiry-form";
import { VehicleCard } from "@/components/cards/vehicle-card";
import { TourCard } from "@/components/cards/tour-card";
import { ReviewMarquee } from "@/components/home/review-marquee";
import { MapAboutSection } from "@/components/home/map-about-section";

const GalleryGrid = dynamic(
  () => import("@/components/home/gallery-grid").then((m) => m.GalleryGrid),
  {
    loading: () => (
      <div className="h-72 rounded-2xl bg-muted/70 animate-pulse" />
    ),
  }
);

const FaqSection = dynamic(
  () => import("@/components/home/faq-section").then((m) => m.FaqSection),
  {
    loading: () => (
      <div className="h-64 rounded-2xl bg-card border border-border animate-pulse" />
    ),
  }
);
import { SectionWave } from "@/components/layout/section-wave";
import { LocalBusinessJsonLd } from "@/components/seo/local-business-jsonld";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/ui/service-icon";
import { SmartImage } from "@/components/ui/smart-image";
import { optimizeCloudinaryUrl } from "@/lib/image-url";
import { buildTelHref, buildWhatsAppHref, cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: settings.seoTitle,
    description: settings.seoDescription,
  };
}

const TRUST_POINTS = [
  {
    icon: Sparkles,
    title: "Clean, Well-Maintained Vehicles",
    desc: "Sanitized, highway-ready cabs and group coaches inspected before every trip.",
  },
  {
    icon: ShieldCheck,
    title: "Route-Experienced Drivers",
    desc: "Polite, punctual drivers skilled across Karnataka ghats and interstate routes.",
  },
  {
    icon: CheckCircle2,
    title: "Clear Upfront Fare Quotes",
    desc: "Transparent itinerary & toll clarity shared directly before you confirm.",
  },
  {
    icon: UserCheck,
    title: "Direct Owner Coordination",
    desc: "Speak directly with Kiran for custom stops, airport timings, and family requests.",
  },
];

const BOOKING_STEPS = [
  {
    step: "01",
    title: "Share Route & Dates",
    desc: "Send your pickup, destination, travel dates, and guest count via form, call, or WhatsApp.",
  },
  {
    step: "02",
    title: "Get a Clear Fare Quote",
    desc: "Receive a customized quote and route suggestions directly from Kiran—no hidden fees.",
  },
  {
    step: "03",
    title: "Manual Confirmation",
    desc: "Confirm your trip on call/WhatsApp and receive your assigned vehicle & driver contact.",
  },
  {
    step: "04",
    title: "Punctual Doorstep Pickup",
    desc: "Relax in a clean, well-maintained vehicle from Bengaluru / Dasanapura to your destination.",
  },
];

const EXPLORE_SPOTS = [
  {
    region: "Karnataka Hill Stations",
    places: "Coorg · Chikmagalur · Sakleshpur",
    desc: "Misty coffee estates, viewpoints, and waterfalls ideal for 2–3 day family escapes.",
    image: "/media/generated/coorg-hills.webp",
    imageFit: "cover" as const,
    focalPoint: "50% 50%",
  },
  {
    region: "Hoysala & UNESCO Heritage",
    places: "Belur · Halebidu · Hampi · Mysuru",
    desc: "Intricate stone carvings, royal palaces, and weekend heritage circuits from Bengaluru.",
    image: "/media/photos/belur-hoysala-group-trip.webp",
    imageFit: "contain" as const,
    focalPoint: "50% 50%",
  },
  {
    region: "Pilgrimage & Coastal Routes",
    places: "Tirupati · Dharmasthala · Kerala Coast",
    desc: "Senior-friendly temple darshan journeys and scenic South India coastal getaways.",
    image: "/media/photos/kerala-coast-cliff-view.webp",
    imageFit: "cover" as const,
    focalPoint: "50% 50%",
  },
];

export default async function HomePage() {
  const [settings, vehicles, tours, services, testimonials, gallery] =
    await Promise.all([
      getSiteSettings(),
      getPublishedVehicles(),
      getPublishedTours(),
      getPublishedServices(),
      getPublishedTestimonials(),
      getPublishedGallery(),
    ]);

  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste Vedhamya Tours N Travels, I would like to enquire about a cab/tour package."
  );

  const vehicleSelectOptions = [
    ...vehicles.map((v) => v.name),
    "Any Suitable Vehicle",
    "Tempo Traveller / Bus (Enquire for availability)",
  ];

  return (
    <>
      <LocalBusinessJsonLd settings={settings} />

      {/* 1. FULL-BLEED PHOTO HERO + GLASSMORPHISM QUICK-QUOTE FORM */}
      <section className="relative overflow-hidden bg-[#082223] text-white pt-8 pb-14 sm:pt-14 sm:pb-24">
        {settings.heroImage &&
        settings.heroImage !== "/media/photos/innova-crysta-fleet-hero.webp" ? (
          <div className="absolute inset-0">
            <Image
              src={optimizeCloudinaryUrl(settings.heroImage)}
              alt={`${settings.businessName} Hero Banner`}
              fill
              priority
              sizes="100vw"
              style={{
                objectPosition: settings.heroFocalPoint || "50% 50%",
              }}
              className="object-cover"
            />
          </div>
        ) : (
          <>
            {/* Desktop 16:9 wide real fleet backdrop */}
            <div className="hidden md:block absolute inset-0">
              <Image
                src="/media/photos/innova-crysta-banner-wide.webp"
                alt="Vedhamya Tours N Travels White and Grey Toyota Innova Crysta Fleet"
                fill
                priority
                sizes="(min-width: 768px) 100vw, 1px"
                style={{ objectPosition: settings.heroFocalPoint || "50% 55%" }}
                className="object-cover"
              />
            </div>
            {/* Mobile 4:5 portrait real fleet backdrop so both cars stay uncropped */}
            <div className="md:hidden absolute inset-0">
              <Image
                src="/media/photos/innova-crysta-hero-mobile.webp"
                alt="Vedhamya Tours N Travels Toyota Innova Crysta Fleet"
                fill
                priority
                sizes="(max-width: 767px) 100vw, 1px"
                style={{ objectPosition: settings.heroFocalPoint || "50% 52%" }}
                className="object-cover"
              />
            </div>
          </>
        )}

        {/* Contrast gradient scrims for crisp WCAG AA readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061d1e]/94 via-[#0a2d2e]/82 to-[#0a2d2e]/52"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061d1e]/90 via-transparent to-[#061d1e]/55"
        />

        <div className="relative z-[2] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy & Immediate Mobile/Desktop CTAs */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-amber-200 shadow-xs">
                <MapPin className="h-4 w-4 text-accent shrink-0" />
                <span>Dasanapura · Tumkur Road · All Bengaluru Pickups</span>
              </div>

              <SplitHeadline
                text={settings.heroHeadline}
                className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-white leading-[1.1]"
              />

              <p className="text-base sm:text-lg text-white/88 leading-relaxed max-w-2xl">
                {settings.heroSubheadline}
              </p>

              {/* Primary CTAs always visible above the fold on mobile */}
              <div className="flex flex-wrap gap-3 pt-1">
                <Button asChild variant="accent" size="lg" className="shadow-lg">
                  <a href={telHref}>
                    <Phone className="h-4 w-4" />
                    Call {settings.phone}
                  </a>
                </Button>
                <Button asChild variant="whatsapp" size="lg" className="shadow-lg">
                  <a href={waHref} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Quote
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="bg-white/12 border-white/30 text-white hover:bg-white/20 backdrop-blur-xs"
                >
                  <Link href="/tours">
                    Explore Tours
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              {/* Confirmed-fact Trust Chips */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  5★ Google Reviews
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                  <MapPin className="h-3.5 w-3.5 text-amber-300" />
                  Bengaluru Based
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                  <Phone className="h-3.5 w-3.5 text-emerald-300" />
                  Call / WhatsApp {settings.phone}
                </span>
              </div>
            </div>

            {/* Right Glassmorphism Quick-Quote Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/30 bg-card/94 backdrop-blur-xl text-foreground p-5 sm:p-7 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.5)]">
                <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-border">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-accent">
                      Fast Owner Response
                    </p>
                    <h2 className="text-xl font-extrabold text-foreground">
                      Request a Quick Fare Quote
                    </h2>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <CarFront className="h-6 w-6" />
                  </div>
                </div>

                <EnquiryForm
                  variant="quick"
                  phone={settings.phone}
                  vehicleOptions={vehicleSelectOptions}
                  source="hero-quick-quote"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom wave into warm trust band */}
        <div className="absolute bottom-0 inset-x-0 z-[2]">
          <SectionWave className="text-[#f5efe2]" />
        </div>
      </section>

      {/* 2. WARM SAFFRON-TINTED TRUST STRIP */}
      <section className="py-10 sm:py-12 bg-[#f5efe2] border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl bg-card p-4 sm:p-5 border border-border/90 shadow-xs"
                >
                  <div className="rounded-xl bg-accent/12 p-2.5 text-accent shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED FLEET */}
      <section className="py-16 sm:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFade>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-accent">
                  Our Vehicles
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                  Clean, Comfortable Fleet Ready for Your Trip
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Confirmed Toyota Innova Crysta fleet in Bengaluru, plus group Tempo Travellers
                  and buses arranged on request—call or enquire for availability and exact fares.
                </p>
              </div>
              <Button asChild variant="outline" className="self-start sm:self-auto">
                <Link href="/fleet">
                  View Fleet Page
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </BlurFade>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                phone={settings.phone}
              />
            ))}

            {/* Group Travel Enquiry Card */}
            <div className="rounded-2xl border border-dashed border-primary/35 bg-gradient-to-br from-secondary/80 to-card p-6 flex flex-col justify-between gap-5 shadow-xs">
              <div className="space-y-3">
                <Badge variant="accent">Group &amp; Event Transport</Badge>
                <h3 className="text-xl font-bold text-foreground">
                  Need a Tempo Traveller or Private Bus?
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Planning a wedding shuttle, temple yatra, college excursion, or large
                  family trip from Bengaluru? Share your passenger count and dates with
                  {" "}{settings.contactPerson} for suitable coach options and a custom quote.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button asChild variant="accent" className="flex-1">
                  <Link href="/book?tripType=Tour+Package&vehicle=Tempo+Traveller+%2F+Bus">
                    Get a Quote
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <a href={telHref}>
                    <Phone className="h-4 w-4" />
                    Call
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. POPULAR TOURS */}
      <section className="relative py-16 sm:py-24 bg-muted/65 border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFade>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-accent">
                  Bengaluru Outstation &amp; Pilgrimage Tours
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                  Popular South India Tour Packages
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Every tour starts from Bengaluru with customizable stops, flexible pacing,
                  and direct itinerary help. Ask for a custom quote anytime.
                </p>
              </div>
              <Button asChild variant="outline" className="self-start sm:self-auto">
                <Link href="/tours">
                  All {tours.length} Tours
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </BlurFade>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {tours.slice(0, 8).map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. SERVICES BENTO GRID (Every card has real/scenic photography) */}
      <section className="py-16 sm:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFade>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-accent">
                  What We Offer
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                  Transport Services Tailored for Every Journey
                </h2>
              </div>
              <Button asChild variant="outline" className="self-start sm:self-auto">
                <Link href="/services">
                  View All Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </BlurFade>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_16px_38px_-14px_rgba(15,61,62,0.22)] flex flex-col",
                  index === 0 ? "md:col-span-2 lg:col-span-2" : ""
                )}
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden bg-muted",
                    index === 0 ? "aspect-[16/8] sm:aspect-[21/9]" : "aspect-[16/10]"
                  )}
                >
                  <SmartImage
                    src={service.image}
                    alt={service.title}
                    sizes={
                      index === 0
                        ? "(max-width: 1024px) 100vw, 66vw"
                        : "(max-width: 768px) 100vw, 33vw"
                    }
                    focalPoint={service.focalPoint || "50% 50%"}
                    imageFit={service.imageFit || "cover"}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-[2]" />
                  <div className="absolute bottom-3.5 left-4 right-4 z-[3] flex items-center gap-3 text-white">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
                      <ServiceIcon name={service.icon} className="h-5 w-5" />
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold leading-snug drop-shadow-xs">
                      {service.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {service.shortDescription}
                  </p>
                  <div className="flex items-center justify-between text-xs font-bold text-primary pt-3 border-t border-border/70">
                    <span>{service.idealVehicles[0] || "Custom vehicle options"}</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Details <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. EXPLORE KARNATAKA & NEARBY */}
      <section className="relative bg-primary text-primary-foreground">
        <SectionWave flip className="text-background" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Explore South India
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Karnataka &amp; Neighboring Destinations from Bengaluru
              </h2>
            </div>
            <Button asChild variant="accent" className="self-start sm:self-auto">
              <Link href="/explore">
                <Compass className="h-4 w-4" />
                Destination Guide
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXPLORE_SPOTS.map((spot) => (
              <div
                key={spot.region}
                className="group rounded-2xl overflow-hidden bg-white/8 border border-white/15 flex flex-col hover:border-amber-300/40 transition-colors"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <SmartImage
                    src={spot.image}
                    alt={spot.places}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    focalPoint={spot.focalPoint}
                    imageFit={spot.imageFit}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent z-[2]" />
                  <div className="absolute bottom-3 left-4 right-4 z-[3]">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      {spot.region}
                    </p>
                    <h3 className="text-lg font-extrabold text-white mt-0.5">
                      {spot.places}
                    </h3>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <p className="text-sm text-primary-foreground/85 leading-relaxed">
                    {spot.desc}
                  </p>
                  <Link
                    href="/explore"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 hover:text-white pt-4"
                  >
                    Plan this route <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
        <SectionWave className="text-background" />
      </section>

      {/* 7. HOW BOOKING WORKS (4 STEPS WITH DOTTED ROUTE CONNECTOR & SUBTLE BACKDROP) */}
      <section className="relative overflow-hidden py-16 sm:py-24 bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
        >
          <Image
            src="/media/generated/highway-roadtrip-banner.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="relative z-[1] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlurFade>
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                Simple &amp; Personal
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                How Booking Works in 4 Easy Steps
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Enquiry-led bookings with manual confirmation so every trip detail is clear.
              </p>
            </div>
          </BlurFade>

          <div className="relative">
            {/* Dotted SVG route connector behind cards on large screens */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 40"
              preserveAspectRatio="none"
              className="hidden lg:block absolute top-11 left-[12%] w-[76%] h-8 text-accent/45 pointer-events-none"
            >
              <path
                d="M0,20 Q300,2 600,20 T1200,20"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="8 10"
                strokeLinecap="round"
              />
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-[1]">
              {BOOKING_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border bg-card/95 backdrop-blur-xs p-6 relative shadow-sm hover:shadow-md transition-shadow"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-white font-display font-extrabold text-base mb-4 shadow-xs">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. GALLERY PREVIEW (NATURAL RATIO MASONRY) */}
      <section className="py-16 sm:py-24 bg-muted/60 border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                Real Trips &amp; Fleet
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Moments from Recent Journeys
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Belur Hoysala heritage group trips, temple darshan circuits, Kerala coastal
                drives, and our Toyota Innova Crysta fleet.
              </p>
            </div>
            <Button asChild variant="outline" className="self-start sm:self-auto">
              <Link href="/gallery">
                Open Full Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <GalleryGrid items={gallery.slice(0, 6)} />
        </div>
      </section>

      {/* 9. 5-STAR GOOGLE REVIEWS MARQUEE (DEEP TEAL + SOFT BLURRED PHOTO BACKDROP) */}
      <section className="relative overflow-hidden bg-[#0b2f30] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20">
          <Image
            src="/media/generated/highway-roadtrip-banner.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover blur-sm scale-105"
          />
          <div className="absolute inset-0 bg-[#0b2f30]/75" />
        </div>

        <SectionWave flip className="relative z-[1] text-muted/60" />

        <div className="relative z-[1] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3.5 py-1.5 text-xs font-bold text-amber-200">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>Verified 5★ Google Customer Reviews</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              What Families &amp; Travellers Say
            </h2>
            <p className="text-sm sm:text-base text-white/80">
              Genuine feedback from our Google Business Profile reviews about clean cars,
              safe driving, and Kiran&apos;s itinerary support.
            </p>
          </div>

          <ReviewMarquee testimonials={testimonials} />
        </div>

        <SectionWave className="relative z-[1] text-[#f5f1e8]" />
      </section>

      {/* 10. FAQ */}
      <section className="py-16 sm:py-24 bg-[#f5f1e8] border-b border-border">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Common Questions
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Frequently Asked Questions
            </h2>
          </div>

          <FaqSection />
        </div>
      </section>

      {/* 11. ABOUT + GOOGLE MAP */}
      <section className="py-16 sm:py-24 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MapAboutSection settings={settings} />
        </div>
      </section>

      {/* 12. FINAL CTA BAND WITH FULL-BLEED SCENIC ROAD BACKDROP */}
      <section className="pb-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#0a2b2c] text-white p-8 sm:p-12 shadow-2xl">
            <div aria-hidden="true" className="absolute inset-0">
              <Image
                src="/media/generated/highway-roadtrip-banner.webp"
                alt=""
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#072122]/94 via-[#0b3334]/84 to-[#0b3334]/65" />
            </div>

            <div className="relative z-[1] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  Ready When You Are
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  Planning a Family Trip, Airport Transfer, or Temple Tour from Bengaluru?
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  Get a clear, no-obligation fare quote directly from {settings.contactPerson}.
                  Clean vehicles, punctual pickups, and safe South India journeys.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <Button asChild variant="accent" size="lg" className="shadow-lg">
                  <Link href="/book">
                    <CalendarCheck className="h-4 w-4" />
                    Book / Get Quote
                  </Link>
                </Button>
                <Button asChild variant="whatsapp" size="lg" className="shadow-lg">
                  <a href={waHref} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="bg-white/12 border-white/30 text-white hover:bg-white/20"
                >
                  <a href={telHref}>
                    <Phone className="h-4 w-4" />
                    Call {settings.phone}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
