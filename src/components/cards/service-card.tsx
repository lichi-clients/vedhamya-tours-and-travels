import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceIcon } from "@/components/ui/service-icon";
import { SmartImage } from "@/components/ui/smart-image";
import { GlowCard } from "@/components/effects/motion-primitives";
import type { Service } from "@/lib/types";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <GlowCard className="overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <SmartImage
          src={service.image}
          alt={service.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          focalPoint={service.focalPoint || "50% 50%"}
          imageFit={service.imageFit || "cover"}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent z-[2]" />
        <div className="absolute bottom-3 left-3.5 right-3.5 z-[3] flex items-center gap-3 text-white">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
            <ServiceIcon name={service.icon} className="h-4 w-4" />
          </span>
          <h2 className="text-base sm:text-lg font-extrabold leading-snug drop-shadow-xs">
            <Link href={`/services/${service.slug}`} className="hover:text-amber-200 transition-colors">
              {service.title}
            </Link>
          </h2>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {service.shortDescription}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {service.idealVehicles.map((v) => (
              <Badge key={v} variant="secondary">
                {v}
              </Badge>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-border flex items-center gap-2.5">
          <Button asChild variant="default" size="sm" className="flex-1">
            <Link href={`/services/${service.slug}`}>Service Details</Link>
          </Button>
          <Button asChild variant="accent" size="sm">
            <Link href="/book">
              Quote <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </GlowCard>
  );
}
