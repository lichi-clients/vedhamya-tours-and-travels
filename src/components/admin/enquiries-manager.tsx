"use client";

import * as React from "react";
import {
  CheckCircle2,
  Download,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { adminFetch } from "@/lib/admin-fetch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { enquiryStatusValues } from "@/lib/validations";
import { buildWhatsAppHref } from "@/lib/utils";
import type { Driver, Enquiry, EnquiryStatus, Vehicle } from "@/lib/types";

const STATUS_BADGE: Record<
  EnquiryStatus,
  "accent" | "secondary" | "warning" | "success" | "default" | "destructive"
> = {
  New: "accent",
  Contacted: "secondary",
  Quoted: "warning",
  Confirmed: "success",
  Completed: "default",
  Cancelled: "destructive",
};

export function EnquiriesManager({
  initialEnquiries,
  vehicles,
  drivers,
}: {
  initialEnquiries: Enquiry[];
  vehicles: Vehicle[];
  drivers: Driver[];
}) {
  const [enquiries, setEnquiries] = React.useState<Enquiry[]>(initialEnquiries);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("All");
  const [page, setPage] = React.useState(1);
  const [editing, setEditing] = React.useState<Enquiry | null>(null);
  const [saving, setSaving] = React.useState(false);

  const PAGE_SIZE = 15;

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      const matchesStatus = statusFilter === "All" || e.status === statusFilter;
      const matchesQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.mobile.includes(q) ||
        e.pickup.toLowerCase().includes(q) ||
        e.destination.toLowerCase().includes(q) ||
        e.referenceCode.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enquiries, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  function exportCsv() {
    const headers = [
      "Reference",
      "Created At",
      "Name",
      "Mobile",
      "Trip Type",
      "Pickup",
      "Destination",
      "Travel Date",
      "Return Date",
      "Passengers",
      "Preferred Vehicle",
      "Status",
      "Quoted Amount",
      "Assigned Vehicle",
      "Driver Name",
      "Driver Phone",
      "Notes",
    ];
    const rows = filtered.map((e) => [
      e.referenceCode,
      e.createdAt,
      e.name,
      e.mobile,
      e.tripType,
      e.pickup,
      e.destination,
      e.travelDate,
      e.returnDate || "",
      String(e.passengers),
      e.vehiclePreference,
      e.status,
      e.quotedAmount || "",
      e.assignedVehicleName || "",
      e.assignedDriverName || "",
      e.assignedDriverPhone || "",
      (e.notes || "").replace(/\r?\n/g, " "),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vedhamya-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function saveEdit(overrideStatus?: EnquiryStatus) {
    if (!editing) return;
    setSaving(true);
    const payload = {
      status: overrideStatus ?? editing.status,
      quotedAmount: editing.quotedAmount || "",
      assignedVehicleId: editing.assignedVehicleId || "",
      assignedVehicleName: editing.assignedVehicleName || "",
      assignedDriverId: editing.assignedDriverId || "",
      assignedDriverName: editing.assignedDriverName || "",
      assignedDriverPhone: editing.assignedDriverPhone || "",
      notes: editing.notes || "",
    };

    try {
      const res = await adminFetch(`/api/admin/enquiries/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 401 || res.status === 403) return;
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Failed to update enquiry");
        return;
      }

      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === editing.id
            ? { ...editing, ...payload, updatedAt: json.updatedAt }
            : item
        )
      );
      toast.success(
        overrideStatus === "Confirmed"
          ? "Booking manually confirmed!"
          : "Enquiry updated"
      );
      setEditing(null);
    } catch {
      toast.error("Failed to save enquiry changes");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this enquiry permanently?")) return;
    try {
      const res = await adminFetch(`/api/admin/enquiries/${id}`, { method: "DELETE" });
      if (res.status === 401 || res.status === 403) return;
      if (!res.ok) {
        toast.error("Unable to delete enquiry");
        return;
      }
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
      toast.success("Enquiry deleted");
    } catch {
      toast.error("Delete failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Enquiries &amp; Bookings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track status, add manual fare quotes, assign vehicle &amp; driver, and confirm
            bookings manually.
          </p>
        </div>

        <Button type="button" variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="h-4 w-4" />
          Export CSV ({filtered.length})
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search by customer name, mobile, destination, or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            {enquiryStatusValues.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Enquiries Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ref / Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Route &amp; Travel</TableHead>
              <TableHead>Vehicle / Driver</TableHead>
              <TableHead>Quote</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  No enquiries match your filter.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((enq) => (
                <TableRow key={enq.id}>
                  <TableCell>
                    <p className="font-bold text-xs text-primary">{enq.referenceCode}</p>
                    <p className="text-xs text-muted-foreground">
                      {enq.createdAt.slice(0, 10)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-sm">{enq.name}</p>
                    <p className="text-xs text-muted-foreground">{enq.mobile}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-sm">
                      {enq.pickup} → {enq.destination}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {enq.travelDate}
                      {enq.returnDate ? ` to ${enq.returnDate}` : ""} · {enq.passengers} guests
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold">
                      {enq.assignedVehicleName || enq.vehiclePreference}
                    </p>
                    {enq.assignedDriverName ? (
                      <p className="text-xs text-emerald-700 flex items-center gap-1">
                        <UserCheck className="h-3 w-3" />
                        {enq.assignedDriverName}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">Unassigned</p>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-semibold">
                      {enq.quotedAmount || "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE[enq.status]}>{enq.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setEditing({ ...enq })}
                      >
                        Manage
                      </Button>
                      <Button asChild variant="ghost" size="icon" title="Reply on WhatsApp">
                        <a
                          href={buildWhatsAppHref(
                            enq.mobile,
                            `Namaste ${enq.name}, regarding your Vedhamya Tours N Travels enquiry (${enq.referenceCode}) for ${enq.pickup} to ${enq.destination} on ${enq.travelDate}: `
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MessageCircle className="h-4 w-4 text-emerald-700" />
                        </a>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Delete enquiry"
                        onClick={() => handleDelete(enq.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {filtered.length > PAGE_SIZE ? (
        <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="font-semibold text-foreground">
              Page {safePage} / {totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {/* Manage / Assign / Confirm Dialog */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          {editing ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  Manage Enquiry · {editing.referenceCode}
                </DialogTitle>
                <DialogDescription>
                  {editing.name} ({editing.mobile}) — {editing.pickup} to{" "}
                  {editing.destination} on {editing.travelDate}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Booking Status
                  </label>
                  <Select
                    value={editing.status}
                    onValueChange={(val) =>
                      setEditing({ ...editing, status: val as EnquiryStatus })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {enquiryStatusValues.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Quoted Amount (Manual)
                  </label>
                  <Input
                    placeholder="e.g., ₹14,500 + tolls/parking"
                    value={editing.quotedAmount || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, quotedAmount: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Assign Vehicle
                  </label>
                  <Select
                    value={editing.assignedVehicleName || "none"}
                    onValueChange={(val) => {
                      if (val === "none") {
                        setEditing({
                          ...editing,
                          assignedVehicleId: "",
                          assignedVehicleName: "",
                        });
                      } else {
                        const found = vehicles.find((v) => v.name === val);
                        setEditing({
                          ...editing,
                          assignedVehicleId: found?.id || "",
                          assignedVehicleName: val,
                        });
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {vehicles.map((v) => (
                        <SelectItem key={v.id} value={v.name}>
                          {v.name} {!v.published ? "(Draft)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Assign Driver (Saved List)
                  </label>
                  <Select
                    value={editing.assignedDriverId || "custom"}
                    onValueChange={(val) => {
                      if (val === "custom") {
                        setEditing({ ...editing, assignedDriverId: "" });
                      } else {
                        const drv = drivers.find((d) => d.id === val);
                        if (drv) {
                          setEditing({
                            ...editing,
                            assignedDriverId: drv.id,
                            assignedDriverName: drv.name,
                            assignedDriverPhone: drv.phone,
                          });
                        }
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select driver" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom / Enter Manually</SelectItem>
                      {drivers.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name} ({d.phone})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Driver Name
                  </label>
                  <Input
                    placeholder="Driver full name"
                    value={editing.assignedDriverName || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, assignedDriverName: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Driver Phone
                  </label>
                  <Input
                    placeholder="10-digit driver phone"
                    value={editing.assignedDriverPhone || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, assignedDriverPhone: e.target.value })
                    }
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Internal Notes
                  </label>
                  <Textarea
                    placeholder="Pickup landmark, advance payment status, itinerary notes..."
                    value={editing.notes || ""}
                    onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  />
                </div>

                {editing.message ? (
                  <div className="sm:col-span-2 rounded-xl bg-muted p-3 text-xs">
                    <p className="font-bold text-foreground mb-1">Customer Message:</p>
                    <p className="text-muted-foreground">{editing.message}</p>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="whatsapp"
                  disabled={saving}
                  onClick={() => saveEdit("Confirmed")}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Booking Manually
                </Button>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="default"
                    disabled={saving}
                    onClick={() => saveEdit()}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Save Changes
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
