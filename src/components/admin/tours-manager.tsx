"use client";

import * as React from "react";
import Image from "next/image";
import { Edit3, Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
import { optimizeCloudinaryUrl } from "@/lib/image-url";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { slugify } from "@/lib/utils";
import type { Tour } from "@/lib/types";

const EMPTY_TOUR: Omit<Tour, "id" | "createdAt" | "updatedAt"> = {
  slug: "",
  title: "",
  destination: "",
  region: "Karnataka",
  suggestedDuration: "2 Nights / 3 Days",
  summary: "",
  highlights: [],
  itinerary: [],
  vehicleOptions: ["Toyota Innova Crysta"],
  inclusions: ["Private vehicle & driver"],
  exclusions: ["Toll, parking & state permits"],
  fareLabel: "Get a quote",
  image: "/media/photos/family-travelers-innova-crysta.webp",
  focalPoint: "50% 50%",
  imageFit: "cover",
  featured: false,
  published: true,
  sortOrder: 10,
};

export function ToursManager({ initialTours }: { initialTours: Tour[] }) {
  const [tours, setTours] = React.useState<Tour[]>(initialTours);
  const [open, setOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(EMPTY_TOUR);
  const [highlightsText, setHighlightsText] = React.useState("");
  const [vehiclesText, setVehiclesText] = React.useState("");
  const [inclusionsText, setInclusionsText] = React.useState("");
  const [exclusionsText, setExclusionsText] = React.useState("");
  const [itineraryText, setItineraryText] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_TOUR);
    setHighlightsText("");
    setVehiclesText("Toyota Innova Crysta");
    setInclusionsText("Private vehicle & driver");
    setExclusionsText("Toll, parking & state permits");
    setItineraryText("Day 1 | Departure from Bengaluru | Early pickup and scenic drive.");
    setOpen(true);
  }

  function openEdit(t: Tour) {
    setEditingId(t.id);
    setForm({
      slug: t.slug,
      title: t.title,
      destination: t.destination,
      region: t.region,
      suggestedDuration: t.suggestedDuration,
      summary: t.summary,
      highlights: t.highlights,
      itinerary: t.itinerary,
      vehicleOptions: t.vehicleOptions,
      inclusions: t.inclusions,
      exclusions: t.exclusions,
      fareLabel: t.fareLabel || "Get a quote",
      image: t.image,
      focalPoint: t.focalPoint || "50% 50%",
      imageFit: t.imageFit || "cover",
      featured: t.featured,
      published: t.published,
      sortOrder: t.sortOrder ?? 10,
    });
    setHighlightsText(t.highlights.join("\n"));
    setVehiclesText(t.vehicleOptions.join(", "));
    setInclusionsText(t.inclusions.join("\n"));
    setExclusionsText(t.exclusions.join("\n"));
    setItineraryText(
      t.itinerary.map((d) => `${d.day} | ${d.title} | ${d.details}`).join("\n")
    );
    setOpen(true);
  }

  async function togglePublish(t: Tour) {
    const res = await adminFetch(`/api/admin/collections/tours/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !t.published }),
    });
    if (res.status === 401 || res.status === 403) return;
    if (!res.ok) {
      toast.error("Failed to update tour");
      return;
    }
    setTours((prev) =>
      prev.map((item) =>
        item.id === t.id ? { ...item, published: !t.published } : item
      )
    );
    toast.success(!t.published ? "Tour published" : "Tour unpublished");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const parsedItinerary = itineraryText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, i) => {
        const parts = line.split("|").map((p) => p.trim());
        return {
          day: parts[0] || `Day ${i + 1}`,
          title: parts[1] || "Tour Sightseeing",
          details: parts[2] || parts[1] || line,
        };
      });

    const payload = {
      ...form,
      slug: form.slug.trim() || slugify(form.title),
      highlights: highlightsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      vehicleOptions: vehiclesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      inclusions: inclusionsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      exclusions: exclusionsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      itinerary: parsedItinerary,
    };

    try {
      if (editingId) {
        const res = await adminFetch(`/api/admin/collections/tours/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.status === 401 || res.status === 403) return;
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error || "Save failed");
          return;
        }
        setTours((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...payload } : item
          )
        );
        toast.success("Tour updated & public site refreshed");
      } else {
        const res = await adminFetch("/api/admin/collections/tours", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.status === 401 || res.status === 403) return;
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error || "Creation failed");
          return;
        }
        setTours((prev) => [...prev, json.item]);
        toast.success("Tour added");
      }
      setOpen(false);
    } catch {
      toast.error("Failed to save tour");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this tour permanently?")) return;
    const res = await adminFetch(`/api/admin/collections/tours/${id}`, {
      method: "DELETE",
    });
    if (res.status === 401 || res.status === 403) return;
    if (!res.ok) {
      toast.error("Delete failed");
      return;
    }
    setTours((prev) => prev.filter((item) => item.id !== id));
    toast.success("Tour deleted");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Tours &amp; Routes
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage Bengaluru outstation tours, highlights, itineraries, and inclusions.
          </p>
        </div>
        <Button type="button" variant="accent" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Tour
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tours.map((t) => (
          <div
            key={t.id}
            className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start gap-3.5">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                <Image
                  src={optimizeCloudinaryUrl(t.image)}
                  alt={t.title}
                  fill
                  unoptimized
                  sizes="96px"
                  style={{ objectPosition: t.focalPoint || "50% 45%" }}
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={t.published ? "success" : "secondary"}>
                    {t.published ? "Published" : "Draft"}
                  </Badge>
                  <Badge variant="outline">{t.destination}</Badge>
                  <Badge variant="secondary">{t.suggestedDuration}</Badge>
                </div>
                <h2 className="text-lg font-bold text-foreground">{t.title}</h2>
                <p className="text-xs text-muted-foreground line-clamp-2">{t.summary}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(t)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                variant={t.published ? "secondary" : "default"}
                size="sm"
                onClick={() => togglePublish(t)}
              >
                {t.published ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Unpublish
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Publish
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive ml-auto"
                onClick={() => handleDelete(t.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Tour Package" : "Add Tour Package"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Tour Title *
                </label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Destination *
                </label>
                <Input
                  required
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Region *
                </label>
                <Input
                  required
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Suggested Duration *
                </label>
                <Input
                  required
                  value={form.suggestedDuration}
                  onChange={(e) =>
                    setForm({ ...form, suggestedDuration: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Image Fit (Optional)
                </label>
                <select
                  className="flex h-11 w-full rounded-xl border border-input bg-card px-3 text-sm"
                  value={form.imageFit || "cover"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      imageFit: e.target.value as "cover" | "contain",
                    })
                  }
                >
                  <option value="cover">Cover (fill frame)</option>
                  <option value="contain">Contain (show full subject)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Tour Destination Photo"
                  folder="tours"
                  required
                  value={form.image}
                  onChange={(url) => setForm({ ...form, image: url })}
                  focalPoint={form.focalPoint}
                  onFocalPointChange={(fp) =>
                    setForm({ ...form, focalPoint: fp })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Summary *
                </label>
                <Textarea
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Highlights (one per line)
                </label>
                <Textarea
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Vehicle Options (comma separated)
                </label>
                <Textarea
                  value={vehiclesText}
                  onChange={(e) => setVehiclesText(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Inclusions (one per line)
                </label>
                <Textarea
                  value={inclusionsText}
                  onChange={(e) => setInclusionsText(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Exclusions (one per line)
                </label>
                <Textarea
                  value={exclusionsText}
                  onChange={(e) => setExclusionsText(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Itinerary (one day per line: Day 1 | Title | Details)
                </label>
                <Textarea
                  className="min-h-[110px]"
                  value={itineraryText}
                  onChange={(e) => setItineraryText(e.target.value)}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              Published on public website
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Tour
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
