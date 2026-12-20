"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, MessageCircle, CalendarCheck, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Wordmark } from "@/components/layout/wordmark";
import { buildTelHref, buildWhatsAppHref, cn, formatPhoneDisplay } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";

const NAV_LINKS = [
  { href: "/fleet", label: "Fleet" },
  { href: "/tours", label: "Tours" },
  { href: "/services", label: "Services" },
  { href: "/explore", label: "Explore" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
];

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste Vedhamya Tours N Travels, I would like to enquire about a cab/tour booking."
  );

  return (
    <header className="sticky top-0 z-40 w-full">
      {settings.announcementBarEnabled && settings.announcementBarText ? (
        <div className="bg-primary text-primary-foreground text-xs sm:text-[13px] py-2 px-4 border-b border-white/10">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-1 text-center sm:text-left">
            <p className="font-medium flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-300 shrink-0 hidden sm:inline" />
              <span>{settings.announcementBarText}</span>
            </p>
            <a
              href={telHref}
              className="hidden md:inline-flex items-center gap-1.5 font-semibold text-amber-200 hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call {settings.contactPerson}: {formatPhoneDisplay(settings.phone)}</span>
            </a>
          </div>
        </div>
      ) : null}

      <div className="bg-background/92 backdrop-blur-md border-b border-border/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <Wordmark />

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/80 hover:text-primary hover:bg-secondary/70"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex h-10 px-3.5 border-primary/25 text-primary hover:bg-primary/5"
            >
              <a href={telHref}>
                <Phone className="h-4 w-4 text-accent" />
                <span>{settings.phone}</span>
              </a>
            </Button>

            <Button
              asChild
              variant="accent"
              size="sm"
              className="h-10 px-4 rounded-xl shadow-sm"
            >
              <Link href="/book">
                <CalendarCheck className="h-4 w-4" />
                <span>Book Now</span>
              </Link>
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="lg:hidden h-10 w-10"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="justify-between">
                <div>
                  <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                  <div className="pb-5 border-b border-border">
                    <Wordmark />
                    <p className="text-xs text-muted-foreground mt-2">
                      {settings.address}
                    </p>
                  </div>
                  <nav aria-label="Mobile navigation" className="mt-5 flex flex-col gap-1">
                    <Link
                      href="/"
                      onClick={() => setOpen(false)}
                      className={cn(
                        "px-3.5 py-3 rounded-xl text-base font-semibold transition-colors",
                        pathname === "/"
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-secondary"
                      )}
                    >
                      Home
                    </Link>
                    {NAV_LINKS.map((item) => {
                      const active =
                        pathname === item.href || pathname.startsWith(`${item.href}/`);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "px-3.5 py-3 rounded-xl text-base font-semibold transition-colors",
                            active
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-secondary"
                          )}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                    <Link
                      href="/book"
                      onClick={() => setOpen(false)}
                      className={cn(
                        "px-3.5 py-3 rounded-xl text-base font-semibold transition-colors",
                        pathname === "/book"
                          ? "bg-accent text-accent-foreground"
                          : "hover:bg-secondary text-accent font-bold"
                      )}
                    >
                      Get a Quote / Book
                    </Link>
                  </nav>
                </div>

                <div className="pt-5 border-t border-border space-y-2.5">
                  <Button asChild className="w-full" variant="default">
                    <a href={telHref}>
                      <Phone className="h-4 w-4" />
                      Call {formatPhoneDisplay(settings.phone)}
                    </a>
                  </Button>
                  <Button asChild className="w-full" variant="whatsapp">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp Enquiry
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
