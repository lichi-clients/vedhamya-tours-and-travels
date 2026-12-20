import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/repository";
import { PageHero } from "@/components/layout/page-hero";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Vedhamya Tours N Travels collects and uses customer enquiry contact details for travel quotes and booking coordination.",
};

export default async function PrivacyPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <PageHero
        eyebrow="Legal & Data Care"
        title="Privacy Policy"
        subtitle={`Last updated: December 2026 · ${settings.businessName}`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />

      <div className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-5 text-sm sm:text-base text-foreground/90 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold">1. Information We Collect</h2>
            <p>
              When you submit a travel enquiry on our website, we collect your name, mobile
              number, pickup location, destination, travel dates, passenger count, and any
              optional trip notes you provide.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold">2. How We Use Your Information</h2>
            <p>
              We use these details strictly to prepare your fare quotation, coordinate vehicle
              and driver assignment, and contact you via phone call or WhatsApp regarding your
              requested journey. We do not sell or rent customer phone numbers to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold">3. Payments &amp; Data Security</h2>
            <p>
              This website does not process online card or UPI payments. Enquiry submissions
              are stored securely in our private database accessible only to authorized{" "}
              {settings.businessName} administrators.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold">4. Contact for Data Updates</h2>
            <p>
              To update or delete your enquiry contact record, please call or WhatsApp{" "}
              {settings.contactPerson} at {settings.phone}, or write to our office at{" "}
              {settings.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
