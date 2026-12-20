import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { Phone, MessageCircle, MapPin, ExternalLink, ShieldCheck } from "lucide-react";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { buildTelHref, buildWhatsAppHref, formatPhoneDisplay } from "@/lib/utils";
import type { SiteSettings, Tour } from "@/lib/types";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter({
  settings,
  tours,
}: {
  settings: SiteSettings;
  tours: Tour[];
}) {
  const currentYear = await getCurrentYear();
  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste Vedhamya Tours N Travels, I would like to request a travel quote."
  );

  return (
    <footer className="relative overflow-hidden bg-[#0a2b2c] text-primary-foreground border-t border-white/10 pb-20 md:pb-0">
      {/* Subtle scenic landscape watermark under dark teal footer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-15">
        <Image
          src="/media/generated/karnataka-landscape-banner.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071f20] via-[#0a2b2c]/85 to-[#0a2b2c]/95" />
      </div>

      <div className="relative z-[1] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Wordmark inverted />
            <p className="text-sm text-primary-foreground/85 leading-relaxed">
              Private cars, Toyota Innova Crysta fleet, and custom family &amp; pilgrimage
              tour travel from Dasanapura, Bengaluru across Karnataka and South India.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-amber-200 border border-white/10">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Direct coordination with {settings.contactPerson}</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-200 mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-primary-foreground/85">
              <li>
                <Link href="/fleet" className="hover:text-white transition-colors">
                  Our Fleet
                </Link>
              </li>
              <li>
                <Link href="/tours" className="hover:text-white transition-colors">
                  Tour Packages
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Transport Services
                </Link>
              </li>
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  Karnataka &amp; South India Guide
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition-colors">
                  Trip Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us &amp; Reviews
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-white transition-colors font-semibold text-amber-200">
                  Book / Get a Quote
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-200 mb-4">
              Popular Routes from Bengaluru
            </h3>
            <ul className="space-y-2.5 text-sm text-primary-foreground/85">
              {tours.slice(0, 6).map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/tours/${t.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    Bengaluru to {t.destination}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-200">
              Contact &amp; Location
            </h3>
            <div className="space-y-3 text-sm text-primary-foreground/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <p className="text-xs text-primary-foreground/75">
                Call or WhatsApp {settings.contactPerson}:{" "}
                <strong className="text-white">{formatPhoneDisplay(settings.phone)}</strong>
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button asChild variant="accent" size="sm">
                  <a href={telHref}>
                    <Phone className="h-3.5 w-3.5" />
                    Call Now
                  </a>
                </Button>
                <Button asChild variant="whatsapp" size="sm">
                  <a href={waHref} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </Button>
              </div>
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 hover:underline pt-1"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-primary-foreground/70">
          <p>
            © {currentYear} {settings.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
