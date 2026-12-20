import Link from "next/link";
import { ChevronRight, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { buildTelHref, buildWhatsAppHref } from "@/lib/utils";
import type { ImageFitMode } from "@/lib/types";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  breadcrumbs: BreadcrumbItem[];
  image?: string;
  imageAlt?: string;
  focalPoint?: string;
  imageFit?: ImageFitMode;
  ctaLabel?: string;
  ctaHref?: string;
  phone?: string;
  whatsappNumber?: string;
}

export function PageHero({
  title,
  subtitle,
  eyebrow,
  breadcrumbs,
  image,
  imageAlt = "",
  focalPoint = "50% 45%",
  imageFit = "cover",
  ctaLabel,
  ctaHref,
  phone,
  whatsappNumber,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#0b2f30] text-white">
      {image ? (
        <div className="absolute inset-0">
          <SmartImage
            src={image}
            alt={imageAlt}
            priority
            sizes="100vw"
            focalPoint={focalPoint}
            imageFit={imageFit}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[2] bg-gradient-to-r from-[#072122]/92 via-[#0b2f30]/78 to-[#0b2f30]/52"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[2] bg-gradient-to-t from-[#072122]/85 via-transparent to-[#072122]/45"
          />
        </div>
      ) : (
        <div aria-hidden="true" className="absolute inset-0">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div
            className="absolute -top-24 right-0 h-72 w-72 rounded-full opacity-25 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(217,119,6,0.75) 0%, transparent 70%)",
            }}
          />
        </div>
      )}

      <div className="relative z-[3] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-white/80">
            {breadcrumbs.map((crumb, idx) => (
              <li key={crumb.label} className="inline-flex items-center gap-1.5">
                {idx > 0 ? <ChevronRight className="h-3.5 w-3.5 text-amber-300/80" /> : null}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-white transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-amber-200 font-semibold">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-3xl space-y-3.5">
          {eyebrow ? (
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-sm sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          ) : null}

          {ctaLabel || phone || whatsappNumber ? (
            <div className="flex flex-wrap gap-3 pt-2">
              {ctaLabel && ctaHref ? (
                <Button asChild variant="accent" size="lg">
                  <Link href={ctaHref}>{ctaLabel}</Link>
                </Button>
              ) : null}
              {whatsappNumber ? (
                <Button asChild variant="whatsapp" size="lg">
                  <a
                    href={buildWhatsAppHref(
                      whatsappNumber,
                      `Namaste Vedhamya Tours N Travels, I am enquiring from ${title}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </Button>
              ) : null}
              {phone ? (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="bg-white/10 border-white/25 text-white hover:bg-white/20"
                >
                  <a href={buildTelHref(phone)}>
                    <Phone className="h-4 w-4" />
                    Call {phone}
                  </a>
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Subtle bottom curve into page surface */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 36"
        preserveAspectRatio="none"
        className="relative z-[3] block w-full h-5 sm:h-7 text-background fill-current -mb-px"
      >
        <path d="M0,28 C360,0 1080,0 1440,28 L1440,36 L0,36 Z" />
      </svg>
    </section>
  );
}
