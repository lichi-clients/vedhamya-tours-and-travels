"use client";

import * as React from "react";
import Image from "next/image";
import { Edit3, Eye, EyeOff, Loader2, Plus, Trash2, X } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { slugify } from "@/lib/utils";
import type { Vehicle, VehicleCategory } from "@/lib/types";

const EMPTY_VEHICLE: Omit<Vehicle, "id" | "createdAt" | "updatedAt"> = {
  slug: "",
  name: "",
  category: "SUV / MUV",
  tagline: "",
  description: "",
  seats: null,
  seatsLabel: "",
  acType: "AC",
  luggageNote: "",
  image: "/media/photos/innova-crysta-twin.webp",
  images: [],
  focalPoint: "50% 58%",
  imageFit: "cover",
  features: [],
  idealFor: [],
  fareLabel: "Call for fare",
  featured: false,
  published: false,
  sortOrder: 10,
};

export function FleetManager({ initialVehicles }: { initialVehicles: Vehicle[] }) {
  const [vehicles, setVehicles] = React.useState<Vehicle[]>(initialVehicles);
  const [open, setOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(EMPTY_VEHICLE);
  const [featuresText, setFeaturesText] = React.useState("");
  const [idealForText, setIdealForText] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_VEHICLE);
    setFeaturesText("");
    setIdealForText("");
    setOpen(true);
  }

  function openEdit(v: Vehicle) {
    setEditingId(v.id);
    setForm({
      slug: v.slug,
      name: v.name,
      category: v.category,
      tagline: v.tagline,
      description: v.description,
      seats: v.seats ?? null,
      seatsLabel: v.seatsLabel || "",
      acType: v.acType,
      luggageNote: v.luggageNote || "",
      image: v.image,
      images: v.images || [],
      focalPoint: v.focalPoint || "50% 58%",
      imageFit: v.imageFit || "cover",
      features: v.features,
      idealFor: v.idealFor,
      fareLabel: v.fareLabel || "Call for fare",
      featured: v.featured,
      published: v.published,
      sortOrder: v.sortOrder ?? 10,
    });
    setFeaturesText(v.features.join("\n"));
    setIdealForText(v.idealFor.join(", "));
    setOpen(true);
  }

  async function togglePublish(v: Vehicle) {
    try {
      const res = await adminFetch(`/api/admin/collections/vehicles/${v.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !v.published }),
      });
      if (res.status === 401 || res.status === 403) return;
      if (!res.ok) {
        const j = await res.json();
        toast.error(j.error || "Update failed");
        return;
      }
      setVehicles((prev) =>
        prev.map((item) =>
          item.id === v.id ? { ...item, published: !v.published } : item
        )
      );
      toast.success(!v.published ? "Vehicle published live" : "Moved to drafts");
    } catch {
      toast.error("Failed to toggle publish state");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      slug: form.slug.trim() || slugify(form.name),
      seats: form.seats ? Number(form.seats) : null,
      features: featuresText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      idealFor: idealForText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        const res = await adminFetch(`/api/admin/collections/vehicles/${editingId}`, {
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
        setVehicles((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...payload } : item
          )
        );
        toast.success("Vehicle updated & public site revalidated");
      } else {
        const res = await adminFetch("/api/admin/collections/vehicles", {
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
        setVehicles((prev) => [...prev, json.item]);
        toast.success("Vehicle added");
      }
      setOpen(false);
    } catch {
      toast.error("Failed to save vehicle");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this vehicle listing permanently?")) return;
    const res = await adminFetch(`/api/admin/collections/vehicles/${id}`, {
      method: "DELETE",
    });
    if (res.status === 401 || res.status === 403) return;
    if (!res.ok) {
      toast.error("Delete failed");
      return;
    }
    setVehicles((prev) => prev.filter((item) => item.id !== id));
    toast.success("Vehicle removed");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Fleet &amp; Vehicles
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Publish verified vehicles or edit seeded drafts (Dzire, Ertiga, Tempo
            Traveller, AC Bus) with real seat counts and photos.
          </p>
        </div>
        <Button type="button" variant="accent" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Vehicle
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-2.5">
              <div className="flex items-start gap-3.5">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                  <Image
                    src={optimizeCloudinaryUrl(v.image)}
                    alt={v.name}
                    fill
                    unoptimized
                    sizes="96px"
                    style={{ objectPosition: v.focalPoint || "50% 58%" }}
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <Badge variant={v.published ? "success" : "secondary"}>
                      {v.published ? "Published" : "Unpublished Draft"}
                    </Badge>
                    <Badge variant="outline">{v.category}</Badge>
                  </div>
                  <h2 className="text-lg font-bold text-foreground">{v.name}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                    {v.tagline}
                  </p>
                </div>
              </div>

              <div className="text-xs text-muted-foreground space-y-1">
                <p>
                  <strong>Seats:</strong>{" "}
                  {v.seats ? `${v.seats} seats` : v.seatsLabel || "Not specified yet"}
                </p>
                <p>
                  <strong>Fare Display:</strong> {v.fareLabel}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(v)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                variant={v.published ? "secondary" : "default"}
                size="sm"
                onClick={() => togglePublish(v)}
              >
                {v.published ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Unpublish
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Publish Live
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive ml-auto"
                onClick={() => handleDelete(v.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Vehicle" : "Add New Vehicle"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Vehicle Name *
                </label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  URL Slug
                </label>
                <Input
                  placeholder="auto-generated if empty"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Category
                </label>
                <Select
                  value={form.category}
                  onValueChange={(val) =>
                    setForm({ ...form, category: val as VehicleCategory })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SUV / MUV">SUV / MUV</SelectItem>
                    <SelectItem value="Sedan">Sedan</SelectItem>
                    <SelectItem value="Tempo Traveller">Tempo Traveller</SelectItem>
                    <SelectItem value="Bus">Bus</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Seats (Optional number)
                </label>
                <Input
                  type="number"
                  placeholder="Leave blank if unconfirmed"
                  value={form.seats ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      seats: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  AC Type
                </label>
                <Input
                  required
                  value={form.acType}
                  onChange={(e) => setForm({ ...form, acType: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Fare Label
                </label>
                <Input
                  value={form.fareLabel}
                  onChange={(e) => setForm({ ...form, fareLabel: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Tagline *
                </label>
                <Input
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2 space-y-3">
                <ImageUploadField
                  label="Main Vehicle Photo"
                  folder="vehicles"
                  required
                  value={form.image}
                  onChange={(url) => setForm({ ...form, image: url })}
                  focalPoint={form.focalPoint}
                  onFocalPointChange={(fp) =>
                    setForm({ ...form, focalPoint: fp })
                  }
                />

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Image Fit (Optional)
                  </label>
                  <Select
                    value={form.imageFit || "cover"}
                    onValueChange={(val) =>
                      setForm({ ...form, imageFit: val as "cover" | "contain" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cover">Cover (fill frame)</SelectItem>
                      <SelectItem value="contain">
                        Contain (show full subject)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Optional extra vehicle photos */}
                <div className="space-y-2 pt-2">
                  {(form.images?.length ?? 0) > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {form.images!.map((extraUrl, idx) => (
                        <div
                          key={`${extraUrl}-${idx}`}
                          className="relative h-16 w-24 overflow-hidden rounded-lg border border-border bg-muted"
                        >
                          <Image
                            src={optimizeCloudinaryUrl(extraUrl)}
                            alt={`Extra photo ${idx + 1}`}
                            fill
                            unoptimized
                            sizes="96px"
                            className="object-cover"
                          />
                          <button
                            type="button"
                            aria-label="Remove extra photo"
                            onClick={() =>
                              setForm({
                                ...form,
                                images: (form.images || []).filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <ImageUploadField
                    label="Extra Vehicle Photos (Optional)"
                    folder="vehicles"
                    multiple
                    value=""
                    onChange={(url) => {
                      if (!url) return;
                      setForm((prev) => ({
                        ...prev,
                        images: [...(prev.images || []), url],
                      }));
                    }}
                    onMultiUploaded={(items) =>
                      setForm((prev) => ({
                        ...prev,
                        images: [
                          ...(prev.images || []),
                          ...items.map((it) => it.url),
                        ],
                      }))
                    }
                  />
                </div>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Description *
                </label>
                <Textarea
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Features (one per line)
                </label>
                <Textarea
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Ideal For (comma separated)
                </label>
                <Textarea
                  value={idealForText}
                  onChange={(e) => setIdealForText(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published on public website
              </label>
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Vehicle
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
