import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/repository";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Booking enquiry terms, manual confirmation, toll/state permit clarity, and travel policies for Vedhamya Tours N Travels Bengaluru.",
};

export default async function TermsPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <PageHero
        eyebrow="Policies & Booking Terms"
        title="Terms of Service"
        subtitle={`Last updated: December 2026 · ${settings.businessName}`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]}
      />

      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-5 text-sm sm:text-base text-foreground/90 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold">1. Enquiry-Led Bookings</h2>
            <p>
              Submitting a form on this website sends a booking enquiry and quote request. A
              booking is confirmed only after {settings.businessName} confirms vehicle
              availability and trip terms with you directly by phone or WhatsApp.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold">2. Quotations, Tolls &amp; Permits</h2>
            <p>
              All vehicle fares, package estimates, highway tolls, parking fees, interstate
              border permits, and driver allowances are communicated transparently in your
              custom quote prior to trip confirmation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold">3. Schedule Changes &amp; Cancellations</h2>
            <p>
              Please inform {settings.contactPerson} at {settings.phone} as early as possible
              if your travel dates, pickup location, or passenger count change so vehicle
              scheduling can be adjusted smoothly.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold">4. Safe &amp; Respectful Travel</h2>
            <p>
              Passengers are expected to adhere to vehicle capacity limits, highway safety
              guidelines, and forest/ghat night-travel regulations where applicable (such as
              Bandipur or Nagarhole transit hours).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
