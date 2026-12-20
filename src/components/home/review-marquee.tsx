import { Quote, Star } from "lucide-react";
import type { Testimonial } from "@/lib/types";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VT";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

function ReviewCard({ item }: { item: Testimonial }) {
  return (
    <article className="w-[310px] sm:w-[370px] shrink-0 rounded-2xl border border-white/15 bg-card text-foreground p-5 sm:p-6 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.35)] flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-0.5 text-amber-500"
            aria-label={`${item.rating} out of 5 stars`}
          >
            {Array.from({ length: item.rating }).map((_, idx) => (
              <Star key={idx} className="h-4 w-4 fill-amber-500 text-amber-500" />
            ))}
          </div>
          <Quote className="h-4 w-4 text-primary/30" />
        </div>
        <p className="text-sm text-foreground/90 leading-relaxed">
          &ldquo;{item.excerpt}&rdquo;
        </p>
      </div>

      <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-extrabold"
          >
            {getInitials(item.author)}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground truncate">{item.author}</p>
            <p className="text-xs text-muted-foreground truncate">{item.badge}</p>
          </div>
        </div>
        {item.routeTag ? (
          <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary">
            {item.routeTag}
          </span>
        ) : null}
      </div>
    </article>
  );
}

export function ReviewMarquee({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null;

  return (
    <div className="relative overflow-hidden py-2">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#0b2f30] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#0b2f30] to-transparent z-10" />

      {/* Marquee track duplicated seamlessly for continuous scroll; stops cleanly under reduced-motion */}
      <div className="animate-marquee gap-5 motion-reduce:flex-wrap motion-reduce:w-full motion-reduce:justify-center">
        {testimonials.map((t) => (
          <ReviewCard key={`a-${t.id}`} item={t} />
        ))}
        <div className="flex gap-5 motion-reduce:hidden" aria-hidden="true">
          {testimonials.map((t) => (
            <ReviewCard key={`b-${t.id}`} item={t} />
          ))}
        </div>
      </div>
    </div>
  );
}
