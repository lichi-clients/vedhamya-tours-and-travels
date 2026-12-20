import Link from "next/link";
import { ArrowRight, Check, Phone, Snowflake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { GlowCard } from "@/components/effects/motion-primitives";
import { buildTelHref } from "@/lib/utils";
import type { Vehicle } from "@/lib/types";

export function VehicleCard({
  vehicle,
  phone,
}: {
  vehicle: Vehicle;
  phone: string;
}) {
  return (
    <GlowCard className="overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <SmartImage
          src={vehicle.image}
          alt={vehicle.name}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          focalPoint={vehicle.focalPoint || "50% 58%"}
          imageFit={vehicle.imageFit || "cover"}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent pointer-events-none z-[2]" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-[3]">
          <Badge variant="default" className="bg-primary/95 backdrop-blur-xs shadow-xs">
            {vehicle.category}
          </Badge>
          <Badge variant="accent" className="backdrop-blur-xs shadow-xs">
            {vehicle.fareLabel || "Call for fare"}
          </Badge>
        </div>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div>
            <h3 className="text-xl font-bold text-foreground">{vehicle.name}</h3>
            <p className="text-sm text-muted-foreground mt-1">{vehicle.tagline}</p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 font-medium text-foreground">
              <Snowflake className="h-3.5 w-3.5 text-primary" />
              {vehicle.acType}
            </span>
            {vehicle.seats ? (
              <span className="inline-flex items-center rounded-lg bg-secondary px-2.5 py-1 font-medium text-foreground">
                {vehicle.seats} Seater
              </span>
            ) : vehicle.seatsLabel ? (
              <span className="inline-flex items-center rounded-lg bg-secondary px-2.5 py-1 font-medium text-foreground">
                {vehicle.seatsLabel}
              </span>
            ) : null}
          </div>

          <ul className="space-y-1.5 pt-1">
            {vehicle.features.slice(0, 4).map((feat) => (
              <li key={feat} className="flex items-start gap-2 text-sm text-foreground/85">
                <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-border flex flex-wrap gap-2.5">
          <Button asChild variant="accent" className="flex-1 min-w-[130px]">
            <Link href={`/book?vehicle=${encodeURIComponent(vehicle.name)}`}>
              Get a Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <a href={buildTelHref(phone)} aria-label={`Call for ${vehicle.name} fare`}>
              <Phone className="h-4 w-4" />
              <span>Call</span>
            </a>
          </Button>
          <Button asChild variant="ghost" size="sm" className="w-full text-primary">
            <Link href={`/fleet/${vehicle.slug}`}>View Vehicle Details</Link>
          </Button>
        </div>
      </div>
    </GlowCard>
  );
}
