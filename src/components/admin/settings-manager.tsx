"use client";

import * as React from "react";
import Image from "next/image";
import { Edit3, Loader2, Plus, Save, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
import { optimizeCloudinaryUrl } from "@/lib/image-url";
import {
  ImageUploadField,
  type UploadedImageInfo,
} from "@/components/admin/image-upload-field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  GalleryCategory,
  GalleryItem,
  SiteSettings,
  Testimonial,
} from "@/lib/types";

export function SettingsManager({
  initialSettings,
  initialTestimonials,
  initialGallery,
}: {
  initialSettings: SiteSettings;
  initialTestimonials: Testimonial[];
  initialGallery: GalleryItem[];
}) {
  const [settings, setSettings] = React.useState<SiteSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = React.useState(false);

  const [testimonials, setTestimonials] =
    React.useState<Testimonial[]>(initialTestimonials);
  const [newReview, setNewReview] = React.useState({
    author: "",
    badge: "5★ Google Review",
    rating: 5,
    excerpt: "",
    routeTag: "",
    published: true,
    sortOrder: 10,
  });
  const [addingReview, setAddingReview] = React.useState(false);

  const [gallery, setGallery] = React.useState<GalleryItem[]>(initialGallery);
  const [newGallery, setNewGallery] = React.useState({
    title: "",
    caption: "",
    category: "Fleet" as GalleryCategory,
    image: "/media/photos/innova-crysta-twin.webp",
    focalPoint: "50% 50%",
    imageFit: "cover" as "cover" | "contain",
    alt: "",
    published: true,
    sortOrder: 10,
  });
  const [addingGallery, setAddingGallery] = React.useState(false);
  const [editingGallery, setEditingGallery] = React.useState<GalleryItem | null>(
    null
  );
  const [savingGalleryEdit, setSavingGalleryEdit] = React.useState(false);
  const [multiCategory, setMultiCategory] =
    React.useState<GalleryCategory>("Group Trips");

  async function saveSiteSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await adminFetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.status === 401 || res.status === 403) return;
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Failed to update settings");
        return;
      }
      toast.success("Site settings saved & public pages refreshed");
    } catch {
      toast.error("Network error saving settings");
    } finally {
      setSavingSettings(false);
    }
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    setAddingReview(true);
    try {
      const res = await adminFetch("/api/admin/collections/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReview),
      });
      if (res.status === 401 || res.status === 403) return;
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Failed to add testimonial");
        return;
      }
      setTestimonials((prev) => [...prev, json.item]);
      setNewReview({
        author: "",
        badge: "5★ Google Review",
        rating: 5,
        excerpt: "",
        routeTag: "",
        published: true,
        sortOrder: 10,
      });
      toast.success("Review added");
    } finally {
      setAddingReview(false);
    }
  }

  async function deleteTestimonial(id: string) {
    if (!confirm("Delete this review?")) return;
    const res = await adminFetch(`/api/admin/collections/testimonials/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      toast.success("Review deleted");
    }
  }

  async function addGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    setAddingGallery(true);
    try {
      const res = await adminFetch("/api/admin/collections/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newGallery,
          alt: newGallery.alt || newGallery.title,
        }),
      });
      if (res.status === 401 || res.status === 403) return;
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Failed to add gallery item");
        return;
      }
      setGallery((prev) => [...prev, json.item]);
      setNewGallery({
        title: "",
        caption: "",
        category: "Fleet",
        image: "/media/photos/innova-crysta-twin.webp",
        focalPoint: "50% 50%",
        imageFit: "cover",
        alt: "",
        published: true,
        sortOrder: 10,
      });
      toast.success("Gallery item added");
    } finally {
      setAddingGallery(false);
    }
  }

  async function deleteGalleryItem(id: string) {
    if (!confirm("Delete this gallery item?")) return;
    const res = await adminFetch(`/api/admin/collections/gallery/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      toast.success("Gallery item deleted");
    }
  }

  async function handleMultiGalleryUpload(items: UploadedImageInfo[]) {
    const created: GalleryItem[] = [];
    for (const item of items) {
      const cleanTitle =
        item.originalName
          .replace(/[-_]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())
          .slice(0, 80) || "Trip Photo";
      const res = await adminFetch("/api/admin/collections/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          caption: `${cleanTitle} — Vedhamya Tours N Travels`,
          category: multiCategory,
          image: item.url,
          focalPoint: "50% 50%",
          imageFit: "cover",
          alt: `${cleanTitle} photo`,
          published: true,
          sortOrder: 10,
        }),
      });
      if (res.status === 401 || res.status === 403) return;
      if (res.ok) {
        const json = await res.json();
        if (json.item) created.push(json.item);
      }
    }
    if (created.length > 0) {
      setGallery((prev) => [...prev, ...created]);
      toast.success(
        `Added ${created.length} gallery item${created.length > 1 ? "s" : ""}. You can edit titles & captions below.`
      );
    }
  }

  async function saveGalleryEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingGallery) return;
    setSavingGalleryEdit(true);
    try {
      const res = await adminFetch(
        `/api/admin/collections/gallery/${editingGallery.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: editingGallery.title,
            caption: editingGallery.caption,
            category: editingGallery.category,
            image: editingGallery.image,
            focalPoint: editingGallery.focalPoint || "50% 50%",
            imageFit: editingGallery.imageFit || "cover",
            alt: editingGallery.alt || editingGallery.title,
          }),
        }
      );
      if (res.status === 401 || res.status === 403) return;
      if (!res.ok) {
        const j = await res.json();
        toast.error(j.error || "Could not save gallery item");
        return;
      }
      setGallery((prev) =>
        prev.map((g) => (g.id === editingGallery.id ? editingGallery : g))
      );
      toast.success("Gallery item updated");
      setEditingGallery(null);
    } finally {
      setSavingGalleryEdit(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
          Site Settings, Reviews &amp; Gallery
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Changes saved here automatically revalidate public pages across the website.
        </p>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General, Hero &amp; SEO</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({testimonials.length})</TabsTrigger>
          <TabsTrigger value="gallery">Gallery ({gallery.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <form
            onSubmit={saveSiteSettings}
            className="rounded-2xl border border-border bg-card p-6 space-y-6 shadow-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Business Name
                </label>
                <Input
                  required
                  value={settings.businessName}
                  onChange={(e) =>
                    setSettings({ ...settings, businessName: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Contact Person
                </label>
                <Input
                  required
                  value={settings.contactPerson}
                  onChange={(e) =>
                    setSettings({ ...settings, contactPerson: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Phone Number
                </label>
                <Input
                  required
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings({ ...settings, phone: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  WhatsApp Number
                </label>
                <Input
                  required
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Business Address
                </label>
                <Input
                  required
                  value={settings.address}
                  onChange={(e) =>
                    setSettings({ ...settings, address: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Announcement Bar Text
                </label>
                <Input
                  value={settings.announcementBarText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      announcementBarText: e.target.value,
                    })
                  }
                />
                <label className="inline-flex items-center gap-2 text-xs font-medium pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.announcementBarEnabled}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcementBarEnabled: e.target.checked,
                      })
                    }
                  />
                  Show top announcement bar
                </label>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Hero Headline
                </label>
                <Input
                  required
                  value={settings.heroHeadline}
                  onChange={(e) =>
                    setSettings({ ...settings, heroHeadline: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Hero Subheadline
                </label>
                <Textarea
                  required
                  value={settings.heroSubheadline}
                  onChange={(e) =>
                    setSettings({ ...settings, heroSubheadline: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Hero Background Image"
                  folder="settings"
                  required
                  value={settings.heroImage}
                  onChange={(url) => setSettings({ ...settings, heroImage: url })}
                  focalPoint={settings.heroFocalPoint}
                  onFocalPointChange={(fp) =>
                    setSettings({ ...settings, heroFocalPoint: fp })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Default SEO Title
                </label>
                <Input
                  required
                  value={settings.seoTitle}
                  onChange={(e) =>
                    setSettings({ ...settings, seoTitle: e.target.value })
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Default SEO Description
                </label>
                <Textarea
                  required
                  value={settings.seoDescription}
                  onChange={(e) =>
                    setSettings({ ...settings, seoDescription: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Instagram URL (Optional)
                </label>
                <Input
                  value={settings.socialLinks?.instagram || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: {
                        ...settings.socialLinks,
                        instagram: e.target.value,
                      },
                    })
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Facebook URL (Optional)
                </label>
                <Input
                  value={settings.socialLinks?.facebook || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: {
                        ...settings.socialLinks,
                        facebook: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="accent" disabled={savingSettings}>
                {savingSettings ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Site Settings
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-border bg-card p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="h-4 w-4 fill-amber-500" />
                    <span className="text-xs font-bold text-foreground">
                      {t.rating}★ · {t.author}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTestimonial(t.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">{t.badge}</p>
                <p className="text-sm text-foreground/90">{t.excerpt}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={addTestimonial}
            className="rounded-2xl border border-border bg-card p-5 space-y-4"
          >
            <h2 className="text-base font-bold">Add Verified Customer Review</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                required
                placeholder="Customer Name"
                value={newReview.author}
                onChange={(e) =>
                  setNewReview({ ...newReview, author: e.target.value })
                }
              />
              <Input
                placeholder="Badge (e.g., 5★ Google Review)"
                value={newReview.badge}
                onChange={(e) =>
                  setNewReview({ ...newReview, badge: e.target.value })
                }
              />
              <Input
                placeholder="Route Tag (optional)"
                value={newReview.routeTag}
                onChange={(e) =>
                  setNewReview({ ...newReview, routeTag: e.target.value })
                }
              />
            </div>
            <Textarea
              required
              placeholder="Review text..."
              value={newReview.excerpt}
              onChange={(e) =>
                setNewReview({ ...newReview, excerpt: e.target.value })
              }
            />
            <Button type="submit" disabled={addingReview}>
              {addingReview ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Review
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="gallery" className="space-y-6">
          {/* Bulk multi-select upload for Gallery */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">
                  Quick Multi-Photo Upload
                </h2>
                <p className="text-xs text-muted-foreground">
                  Select multiple trip photos at once to create gallery items immediately.
                </p>
              </div>
              <div className="w-full sm:w-48">
                <Select
                  value={multiCategory}
                  onValueChange={(val) =>
                    setMultiCategory(val as GalleryCategory)
                  }
                >
                  <SelectTrigger aria-label="Default category for multi-upload">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fleet">Fleet</SelectItem>
                    <SelectItem value="Group Trips">Group Trips</SelectItem>
                    <SelectItem value="Pilgrimage">Pilgrimage</SelectItem>
                    <SelectItem value="Coastal & Hills">
                      Coastal &amp; Hills
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <ImageUploadField
              label="Upload Multiple Gallery Photos"
              folder="gallery"
              multiple
              value=""
              onChange={() => {}}
              onMultiUploaded={(items) => void handleMultiGalleryUpload(items)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gallery.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col justify-between"
              >
                <div className="relative aspect-[16/10] w-full bg-muted">
                  <Image
                    src={optimizeCloudinaryUrl(g.image)}
                    alt={g.alt || g.title}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 33vw"
                    style={{ objectPosition: g.focalPoint || "50% 50%" }}
                    className="object-cover"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{g.category}</Badge>
                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${g.title}`}
                        onClick={() => setEditingGallery({ ...g })}
                      >
                        <Edit3 className="h-4 w-4 text-primary" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${g.title}`}
                        onClick={() => deleteGalleryItem(g.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <p className="font-bold text-sm">{g.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {g.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={addGalleryItem}
            className="rounded-2xl border border-border bg-card p-5 space-y-4"
          >
            <h2 className="text-base font-bold">Add Single Gallery Photo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                required
                placeholder="Photo Title"
                value={newGallery.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setNewGallery((prev) => ({
                    ...prev,
                    title,
                    alt:
                      !prev.alt || prev.alt === `${prev.title} — Vedhamya Tours N Travels`
                        ? title
                          ? `${title} — Vedhamya Tours N Travels`
                          : ""
                        : prev.alt,
                  }));
                }}
              />
              <Select
                value={newGallery.category}
                onValueChange={(val) =>
                  setNewGallery({
                    ...newGallery,
                    category: val as GalleryCategory,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fleet">Fleet</SelectItem>
                  <SelectItem value="Group Trips">Group Trips</SelectItem>
                  <SelectItem value="Pilgrimage">Pilgrimage</SelectItem>
                  <SelectItem value="Coastal & Hills">Coastal &amp; Hills</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder={
                  newGallery.title
                    ? `Alt text (suggested: ${newGallery.title})`
                    : "Accessible Alt Text"
                }
                value={newGallery.alt}
                onChange={(e) =>
                  setNewGallery({ ...newGallery, alt: e.target.value })
                }
              />
              <Select
                value={newGallery.imageFit}
                onValueChange={(val) =>
                  setNewGallery({
                    ...newGallery,
                    imageFit: val as "cover" | "contain",
                  })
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

            <ImageUploadField
              label="Gallery Photo"
              folder="gallery"
              required
              value={newGallery.image}
              onChange={(url) => setNewGallery({ ...newGallery, image: url })}
              focalPoint={newGallery.focalPoint}
              onFocalPointChange={(fp) =>
                setNewGallery({ ...newGallery, focalPoint: fp })
              }
            />

            <Textarea
              required
              placeholder="Caption..."
              value={newGallery.caption}
              onChange={(e) =>
                setNewGallery({ ...newGallery, caption: e.target.value })
              }
            />
            <Button type="submit" disabled={addingGallery}>
              {addingGallery ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add Gallery Item
            </Button>
          </form>

          <Dialog
            open={Boolean(editingGallery)}
            onOpenChange={(o) => !o && setEditingGallery(null)}
          >
            <DialogContent className="max-w-xl">
              {editingGallery ? (
                <>
                  <DialogHeader>
                    <DialogTitle>Edit Gallery Item</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={saveGalleryEdit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        required
                        placeholder="Photo Title"
                        value={editingGallery.title}
                        onChange={(e) =>
                          setEditingGallery({
                            ...editingGallery,
                            title: e.target.value,
                          })
                        }
                      />
                      <Select
                        value={editingGallery.category}
                        onValueChange={(val) =>
                          setEditingGallery({
                            ...editingGallery,
                            category: val as GalleryCategory,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Fleet">Fleet</SelectItem>
                          <SelectItem value="Group Trips">Group Trips</SelectItem>
                          <SelectItem value="Pilgrimage">Pilgrimage</SelectItem>
                          <SelectItem value="Coastal & Hills">
                            Coastal &amp; Hills
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Alt Text"
                        value={editingGallery.alt}
                        onChange={(e) =>
                          setEditingGallery({
                            ...editingGallery,
                            alt: e.target.value,
                          })
                        }
                      />
                      <Select
                        value={editingGallery.imageFit || "cover"}
                        onValueChange={(val) =>
                          setEditingGallery({
                            ...editingGallery,
                            imageFit: val as "cover" | "contain",
                          })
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
                    <ImageUploadField
                      label="Gallery Photo"
                      folder="gallery"
                      required
                      value={editingGallery.image}
                      onChange={(url) =>
                        setEditingGallery({ ...editingGallery, image: url })
                      }
                      focalPoint={editingGallery.focalPoint}
                      onFocalPointChange={(fp) =>
                        setEditingGallery({
                          ...editingGallery,
                          focalPoint: fp,
                        })
                      }
                    />
                    <Textarea
                      required
                      placeholder="Caption"
                      value={editingGallery.caption}
                      onChange={(e) =>
                        setEditingGallery({
                          ...editingGallery,
                          caption: e.target.value,
                        })
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditingGallery(null)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={savingGalleryEdit}>
                        {savingGalleryEdit ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : null}
                        Save Changes
                      </Button>
                    </div>
                  </form>
                </>
              ) : null}
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
