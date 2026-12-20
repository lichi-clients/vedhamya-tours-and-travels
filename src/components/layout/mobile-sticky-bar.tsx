import Link from "next/link";
import { Phone, MessageCircle, CalendarCheck } from "lucide-react";
import { buildTelHref, buildWhatsAppHref } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";

export function MobileStickyBar({ settings }: { settings: SiteSettings }) {
  const telHref = buildTelHref(settings.phone);
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste Vedhamya Tours N Travels, I would like to enquire about a cab/tour booking."
  );

  return (
    <div
      role="region"
      aria-label="Quick contact actions"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-card/95 backdrop-blur-md border-t border-border shadow-[0_-8px_24px_rgba(15,61,62,0.12)] px-3 py-2"
    >
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
        <a
          href={telHref}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground h-11 text-xs font-bold shadow-xs active:scale-[0.98] transition-transform"
        >
          <Phone className="h-4 w-4" />
          <span>Call</span>
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#15803d] text-white h-11 text-xs font-bold shadow-xs active:scale-[0.98] transition-transform"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp</span>
        </a>
        <Link
          href="/book"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-accent text-accent-foreground h-11 text-xs font-bold shadow-xs active:scale-[0.98] transition-transform"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book</span>
        </Link>
      </div>
    </div>
  );
}
