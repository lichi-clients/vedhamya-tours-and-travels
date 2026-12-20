import type { Metadata } from "next";
import { Star, ShieldCheck, CheckCircle2, HeartHandshake } from "lucide-react";
import { getPublishedTestimonials, getSiteSettings } from "@/lib/data/repository";
import { MapAboutSection } from "@/components/home/map-about-section";
import { PageHero } from "@/components/layout/page-hero";
import { LocalBusinessJsonLd } from "@/components/seo/local-business-jsonld";

export const metadata: Metadata = {
  title: "About Us & Customer Reviews | Dasanapura, Bengaluru",
  description:
    "Learn about Vedhamya Tours N Travels in Huskur, Dasanapura, Bengaluru — our focus on clean vehicles, safe drivers, and verified 5-star Google customer reviews.",
};

export default async function AboutPage() {
  const [settings, testimonials] = await Promise.all([
    getSiteSettings(),
    getPublishedTestimonials(),
  ]);

  return (
    <div>
      <LocalBusinessJsonLd settings={settings} />

      <PageHero
        eyebrow="About Vedhamya Tours N Travels"
        title="Personal Care, Clean Vehicles & Punctual Journeys"
        subtitle={`Operating from Huskur in Dasanapura Hobli, Bengaluru North, ${settings.businessName} helps families, pilgrims, and groups travel safely across Karnataka and neighboring South Indian states.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        image="/media/photos/family-travelers-innova-crysta.webp"
        imageAlt="Happy Vedhamya Tours N Travels guests beside white Toyota Innova Crysta"
        focalPoint="50% 25%"
        imageFit="contain"
        ctaLabel="Get a Quote"
        ctaHref="/book"
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />

      <div className="py-12 sm:py-16 space-y-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-2.5 shadow-xs">
              <ShieldCheck className="h-7 w-7 text-primary" />
              <h2 className="text-lg font-bold">Safety-First Driving</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Polite, well-mannered drivers experienced on Western Ghats hairpin bends
                and interstate highways.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 space-y-2.5 shadow-xs">
              <CheckCircle2 className="h-7 w-7 text-primary" />
              <h2 className="text-lg font-bold">Clean &amp; Maintained Fleet</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Spotless cabins, comfortable seating, and luggage carrier options for
                worry-free multi-day family trips.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 space-y-2.5 shadow-xs">
              <HeartHandshake className="h-7 w-7 text-primary" />
              <h2 className="text-lg font-bold">Direct Itinerary Support</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Practical stopover and route planning directly with{" "}
                {settings.contactPerson}—no impersonal call centers.
              </p>
            </div>
          </div>

          <section className="space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                Verified Feedback
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                5★ Google Customer Reviews
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="rounded-2xl border border-border bg-card p-6 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-amber-500 text-amber-500" />
                      ))}
                    </div>
                    <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                      &ldquo;{t.excerpt}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-foreground">{t.author}</p>
                      <p className="text-xs text-muted-foreground">{t.badge}</p>
                    </div>
                    {t.routeTag ? (
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                        {t.routeTag}
                      </span>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <MapAboutSection settings={settings} />
        </div>
      </div>
    </div>
  );
}
