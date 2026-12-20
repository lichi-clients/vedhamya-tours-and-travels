import { MessageCircle } from "lucide-react";
import { buildWhatsAppHref } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";

export function FloatingWhatsApp({ settings }: { settings: SiteSettings }) {
  const waHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "Namaste Vedhamya Tours N Travels, I would like to request a quote for a trip."
  );

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Vedhamya Tours N Travels"
      className="hidden md:flex fixed bottom-6 right-6 z-40 group items-center gap-2.5 rounded-full bg-[#15803d] text-white pl-4 pr-5 py-3 shadow-[0_10px_28px_rgba(21,128,61,0.35)] hover:bg-[#166534] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inline-flex h-full w-full rounded-full bg-emerald-300/40 animate-ping"
        />
        <MessageCircle className="relative h-5 w-5" />
      </span>
      <span className="text-sm font-bold tracking-tight">WhatsApp Quote</span>
    </a>
  );
}
