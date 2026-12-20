"use client";

import * as React from "react";
import { Edit3, Loader2, Phone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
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
import type { Driver } from "@/lib/types";

const EMPTY_DRIVER = {
  name: "",
  phone: "",
  vehicleSpecialty: "",
  active: true,
  notes: "",
};

export function DriversManager({ initialDrivers }: { initialDrivers: Driver[] }) {
  const [drivers, setDrivers] = React.useState<Driver[]>(initialDrivers);
  const [open, setOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(EMPTY_DRIVER);
  const [saving, setSaving] = React.useState(false);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_DRIVER);
    setOpen(true);
  }

  function openEdit(d: Driver) {
    setEditingId(d.id);
    setForm({
      name: d.name,
      phone: d.phone,
      vehicleSpecialty: d.vehicleSpecialty || "",
      active: d.active,
      notes: d.notes || "",
    });
    setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const res = await adminFetch(`/api/admin/collections/drivers/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (res.status === 401 || res.status === 403) return;
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error || "Update failed");
          return;
        }
        setDrivers((prev) =>
          prev.map((d) => (d.id === editingId ? { ...d, ...form } : d))
        );
        toast.success("Driver updated");
      } else {
        const res = await adminFetch("/api/admin/collections/drivers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (res.status === 401 || res.status === 403) return;
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error || "Add failed");
          return;
        }
        setDrivers((prev) => [json.item, ...prev]);
        toast.success("Driver added");
      }
      setOpen(false);
    } catch {
      toast.error("Failed to save driver");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this driver?")) return;
    const res = await adminFetch(`/api/admin/collections/drivers/${id}`, {
      method: "DELETE",
    });
    if (res.status === 401 || res.status === 403) return;
    if (!res.ok) {
      toast.error("Delete failed");
      return;
    }
    setDrivers((prev) => prev.filter((d) => d.id !== id));
    toast.success("Driver removed");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Drivers Directory
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Maintain your driver roster for quick assignment in Enquiries &amp; Bookings.
          </p>
        </div>
        <Button type="button" variant="accent" onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Driver
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {drivers.map((d) => (
          <div
            key={d.id}
            className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant={d.active ? "success" : "secondary"}>
                  {d.active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <h2 className="text-lg font-bold text-foreground">{d.name}</h2>
              <p className="text-sm font-medium text-primary flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                {d.phone}
              </p>
              {d.vehicleSpecialty ? (
                <p className="text-xs text-muted-foreground">{d.vehicleSpecialty}</p>
              ) : null}
              {d.notes ? (
                <p className="text-xs text-muted-foreground italic">{d.notes}</p>
              ) : null}
            </div>

            <div className="pt-3 border-t border-border flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(d)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive ml-auto"
                onClick={() => handleDelete(d.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Driver" : "Add Driver"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-muted-foreground">
                Driver Name *
              </label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-muted-foreground">
                Mobile Number *
              </label>
              <Input
                required
                placeholder="10-digit Indian mobile"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-muted-foreground">
                Vehicle / Route Specialty
              </label>
              <Input
                placeholder="e.g., Innova Crysta, Coorg & Tirupati"
                value={form.vehicleSpecialty}
                onChange={(e) =>
                  setForm({ ...form, vehicleSpecialty: e.target.value })
                }
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-muted-foreground">
                Notes
              </label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Available for assignment
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Driver
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
