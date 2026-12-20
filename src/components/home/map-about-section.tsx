import Link from "next/link";
import { ExternalLink, MapPin, MessageCircle, Phone, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildTelHref, buildWhatsAppHref, formatPhoneDisplay } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";

export function MapAboutSection({ settings }: { settings: SiteSettings }) {
  const mapEmbedUrl = `https://maps.google.com/maps?q=${settings.mapLat},${settings.mapLng}&z=15&output=embed`;
  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste Vedhamya Tours N Travels, I would like to discuss a travel booking."
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-xs">
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            Based in Dasanapura, Bengaluru
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Travel with a trusted Bengaluru operator
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Led by {settings.contactPerson}, {settings.businessName} focuses on clean,
            well-maintained vehicles, polite and route-knowledgeable drivers, and personal
            itinerary guidance for families, pilgrims, and corporate groups.
          </p>

          <div className="space-y-3 pt-2 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">Office Address</p>
                <p className="text-muted-foreground">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UserCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">Direct Coordinator</p>
                <p className="text-muted-foreground">
                  {settings.contactPerson} · {formatPhoneDisplay(settings.phone)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild variant="default">
            <a href={telHref}>
              <Phone className="h-4 w-4" />
              Call Now
            </a>
          </Button>
          <Button asChild variant="whatsapp">
            <a href={waHref} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link href="/about">About Us</Link>
          </Button>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-border bg-card overflow-hidden shadow-xs flex flex-col">
        <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] bg-muted">
          <iframe
            title="Vedhamya Tours N Travels Location Map"
            src={mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full min-h-[300px] sm:min-h-[360px] border-0"
          />
        </div>
        <div className="px-5 py-3 bg-muted/60 border-t border-border flex items-center justify-between gap-4 text-xs">
          <span className="text-muted-foreground font-medium truncate">
            Huskur, Dasanapura, Bengaluru 562162
          </span>
          <a
            href={settings.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-primary hover:underline shrink-0"
          >
            <span>Directions on Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
