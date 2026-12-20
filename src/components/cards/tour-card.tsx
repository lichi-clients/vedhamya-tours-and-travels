import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { GlowCard } from "@/components/effects/motion-primitives";
import type { Tour } from "@/lib/types";

export function TourCard({ tour }: { tour: Tour }) {
  return (
    <GlowCard className="overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <SmartImage
          src={tour.image}
          alt={tour.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          focalPoint={tour.focalPoint || "50% 45%"}
          imageFit={tour.imageFit || "cover"}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15 z-[2]" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-[3]">
          <Badge variant="accent" className="shadow-xs">
            {tour.fareLabel || "Get a quote"}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-black/55 backdrop-blur-xs text-white px-2.5 py-1 rounded-full">
            <Clock className="h-3 w-3 text-amber-300" />
            {tour.suggestedDuration}
          </span>
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 z-[3] text-white space-y-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <MapPin className="h-3 w-3" />
            {tour.destination}
          </span>
          <h3 className="text-base font-extrabold leading-snug line-clamp-2 drop-shadow-xs">
            <Link href={`/tours/${tour.slug}`} className="hover:text-amber-200 transition-colors">
              {tour.title}
            </Link>
          </h3>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
            {tour.region}
          </p>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {tour.summary}
          </p>
        </div>

        <div className="pt-3 border-t border-border flex items-center gap-2">
          <Button asChild variant="default" size="sm" className="flex-1">
            <Link href={`/tours/${tour.slug}`}>
              Itinerary
            </Link>
          </Button>
          <Button asChild variant="accent" size="sm">
            <Link
              href={`/book?destination=${encodeURIComponent(tour.destination)}&tripType=Tour+Package`}
            >
              Get a Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </GlowCard>
  );
}
