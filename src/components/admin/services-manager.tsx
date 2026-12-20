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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { slugify } from "@/lib/utils";
import type { Service } from "@/lib/types";

const ICONS = ["Car", "Compass", "Plane", "Sparkles", "Users", "Briefcase", "HeartHandshake"];

const EMPTY_SERVICE: Omit<Service, "id" | "createdAt" | "updatedAt"> = {
  slug: "",
  title: "",
  shortDescription: "",
  description: "",
  icon: "Car",
  idealVehicles: ["Toyota Innova Crysta"],
  highlights: [],
  image: "/media/photos/innova-crysta-twin.webp",
  focalPoint: "50% 50%",
  imageFit: "cover",
  featured: false,
  published: true,
  sortOrder: 10,
};

export function ServicesManager({ initialServices }: { initialServices: Service[] }) {
  const [services, setServices] = React.useState<Service[]>(initialServices);
  const [open, setOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(EMPTY_SERVICE);
  const [highlightsText, setHighlightsText] = React.useState("");
  const [vehiclesText, setVehiclesText] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_SERVICE);
    setHighlightsText("");
    setVehiclesText("Toyota Innova Crysta");
    setOpen(true);
  }

  function openEdit(s: Service) {
    setEditingId(s.id);
    setForm({
      slug: s.slug,
      title: s.title,
      shortDescription: s.shortDescription,
      description: s.description,
      icon: s.icon,
      idealVehicles: s.idealVehicles,
      highlights: s.highlights,
      image: s.image,
      focalPoint: s.focalPoint || "50% 50%",
      imageFit: s.imageFit || "cover",
      featured: s.featured,
      published: s.published,
      sortOrder: s.sortOrder ?? 10,
    });
    setHighlightsText(s.highlights.join("\n"));
    setVehiclesText(s.idealVehicles.join(", "));
    setOpen(true);
  }

  async function togglePublish(s: Service) {
    const res = await adminFetch(`/api/admin/collections/services/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !s.published }),
    });
    if (res.status === 401 || res.status === 403) return;
    if (!res.ok) {
      toast.error("Failed to update service");
      return;
    }
    setServices((prev) =>
      prev.map((item) =>
        item.id === s.id ? { ...item, published: !s.published } : item
      )
    );
    toast.success(!s.published ? "Service published" : "Service unpublished");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      slug: form.slug.trim() || slugify(form.title),
      highlights: highlightsText
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean),
      idealVehicles: vehiclesText
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        const res = await adminFetch(`/api/admin/collections/services/${editingId}`, {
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
        setServices((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...payload } : item
          )
        );
        toast.success("Service updated & public site refreshed");
      } else {
        const res = await adminFetch("/api/admin/collections/services", {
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
        setServices((prev) => [...prev, json.item]);
        toast.success("Service added");
      }
      setOpen(false);
    } catch {
      toast.error("Failed to save service");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this service permanently?")) return;
    const res = await adminFetch(`/api/admin/collections/services/${id}`, {
      method: "DELETE",
    });
    if (res.status === 401 || res.status === 403) return;
    if (!res.ok) {
      toast.error("Delete failed");
      return;
    }
    setServices((prev) => prev.filter((item) => item.id !== id));
    toast.success("Service deleted");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Services
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add, edit, publish, or hide transport service offerings.
          </p>
        </div>
        <Button type="button" variant="accent" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Service
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {services.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start gap-3.5">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                <Image
                  src={optimizeCloudinaryUrl(s.image)}
                  alt={s.title}
                  fill
                  unoptimized
                  sizes="96px"
                  style={{ objectPosition: s.focalPoint || "50% 50%" }}
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex gap-1.5">
                  <Badge variant={s.published ? "success" : "secondary"}>
                    {s.published ? "Published" : "Draft"}
                  </Badge>
                  <Badge variant="outline">{s.icon}</Badge>
                </div>
                <h2 className="text-lg font-bold text-foreground">{s.title}</h2>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {s.shortDescription}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(s)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                variant={s.published ? "secondary" : "default"}
                size="sm"
                onClick={() => togglePublish(s)}
              >
                {s.published ? (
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
                onClick={() => handleDelete(s.id)}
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
            <DialogTitle>{editingId ? "Edit Service" : "Add Service"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Title *
                </label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Icon
                </label>
                <Select
                  value={form.icon}
                  onValueChange={(val) => setForm({ ...form, icon: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ICONS.map((icon) => (
                      <SelectItem key={icon} value={icon}>
                        {icon}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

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
                    <SelectItem value="contain">Contain (show full subject)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Service Photo"
                  folder="services"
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
                  Short Description *
                </label>
                <Input
                  required
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm({ ...form, shortDescription: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Full Description *
                </label>
                <Textarea
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                  Ideal Vehicles (comma separated)
                </label>
                <Textarea
                  value={vehiclesText}
                  onChange={(e) => setVehiclesText(e.target.value)}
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
                Save Service
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
