"use client";

import * as React from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import { optimizeCloudinaryUrl } from "@/lib/image-url";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { GalleryCategory, GalleryItem } from "@/lib/types";

const CATEGORIES: Array<"All" | GalleryCategory> = [
  "All",
  "Fleet",
  "Group Trips",
  "Pilgrimage",
  "Coastal & Hills",
];

// Natural dimensions for local assets so masonry tiles preserve exact ratios with zero CLS or cropping
const NATURAL_DIMS: Record<string, { w: number; h: number }> = {
  "/media/photos/innova-crysta-twin.webp": { w: 900, h: 582 },
  "/media/photos/innova-crysta-fleet-hero.webp": { w: 1200, h: 896 },
  "/media/photos/innova-crysta-banner-wide.webp": { w: 1600, h: 900 },
  "/media/photos/innova-crysta-hero-mobile.webp": { w: 880, h: 1100 },
  "/media/photos/belur-hoysala-group-trip.webp": { w: 960, h: 402 },
  "/media/photos/hanuman-temple-pilgrimage.webp": { w: 760, h: 787 },
  "/media/photos/karnataka-temple-darshan.webp": { w: 780, h: 840 },
  "/media/photos/kerala-coast-cliff-view.webp": { w: 960, h: 718 },
  "/media/photos/family-travelers-innova-crysta.webp": { w: 760, h: 977 },
};

export function GalleryGrid({
  items,
  showFilters = false,
}: {
  items: GalleryItem[];
  showFilters?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = React.useState<
    "All" | GalleryCategory
  >("All");
  const [activeItem, setActiveItem] = React.useState<GalleryItem | null>(null);

  const filtered = React.useMemo(() => {
    if (selectedCategory === "All") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div className="space-y-6">
      {showFilters ? (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Gallery categories"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer border min-h-[44px]",
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:bg-secondary"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      ) : null}

      {/* Masonry columns preserve every real photo's natural aspect ratio (portrait, landscape, or wide) */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
        {filtered.map((item) => {
          const dims = NATURAL_DIMS[item.image] ?? { w: 960, h: 720 };
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveItem(item)}
              className="group relative block w-full break-inside-avoid text-left rounded-2xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="relative w-full overflow-hidden bg-muted">
                <Image
                  src={optimizeCloudinaryUrl(item.image)}
                  alt={item.alt || item.title}
                  width={dims.w}
                  height={dims.h}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-90 group-hover:opacity-100 transition-opacity" />
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 rounded-full bg-black/50 backdrop-blur-xs p-2 text-white opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Expand className="h-4 w-4" />
                </span>
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <Badge variant="accent" className="mb-1.5 text-[11px]">
                    {item.category}
                  </Badge>
                  <h3 className="text-base font-bold leading-snug">{item.title}</h3>
                  <p className="text-xs text-white/85 line-clamp-2 mt-0.5">
                    {item.caption}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <Dialog
        open={Boolean(activeItem)}
        onOpenChange={(open) => !open && setActiveItem(null)}
      >
        <DialogContent className="max-w-3xl p-4 sm:p-6">
          {activeItem ? (
            <>
              <DialogHeader>
                <DialogTitle>{activeItem.title}</DialogTitle>
                <DialogDescription>{activeItem.caption}</DialogDescription>
              </DialogHeader>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-black/95">
                <Image
                  src={optimizeCloudinaryUrl(activeItem.image)}
                  alt={activeItem.alt || activeItem.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-contain"
                />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
