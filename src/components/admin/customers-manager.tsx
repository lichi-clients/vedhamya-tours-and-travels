"use client";

import * as React from "react";
import { History, Loader2, MessageCircle, Search } from "lucide-react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { buildWhatsAppHref } from "@/lib/utils";
import type { Customer, Enquiry } from "@/lib/types";

export function CustomersManager({
  initialCustomers,
  enquiries,
}: {
  initialCustomers: Customer[];
  enquiries: Enquiry[];
}) {
  const [customers, setCustomers] = React.useState<Customer[]>(initialCustomers);
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<Customer | null>(null);
  const [saving, setSaving] = React.useState(false);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        c.lastDestination.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const selectedHistory = React.useMemo(() => {
    if (!selected) return [];
    return enquiries.filter(
      (e) => e.customerId === selected.id || e.mobile === selected.mobile
    );
  }, [selected, enquiries]);

  async function saveNotes() {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await adminFetch(`/api/admin/collections/customers/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selected.name,
          notes: selected.notes || "",
        }),
      });
      if (res.status === 401 || res.status === 403) return;
      if (!res.ok) {
        const j = await res.json();
        toast.error(j.error || "Update failed");
        return;
      }
      setCustomers((prev) =>
        prev.map((c) => (c.id === selected.id ? selected : c))
      );
      toast.success("Customer notes saved");
      setSelected(null);
    } catch {
      toast.error("Failed to save notes");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
          Customers &amp; Contacts
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Automatically created when enquiries are submitted. View repeat trips and
          contact history.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input
          placeholder="Search customer by name, mobile, or route..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Last Route</TableHead>
              <TableHead>Enquiries</TableHead>
              <TableHead>Last Enquiry</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                  No customer records yet. Customers are created automatically on new enquiries.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-semibold">{c.name}</TableCell>
                  <TableCell>{c.mobile}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {c.lastPickup} → {c.lastDestination}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{c.enquiryCount}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {c.lastEnquiryAt.slice(0, 10)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected({ ...c })}
                      >
                        <History className="h-3.5 w-3.5" />
                        History &amp; Notes
                      </Button>
                      <Button asChild variant="ghost" size="icon">
                        <a
                          href={buildWhatsAppHref(c.mobile)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${c.name}`}
                        >
                          <MessageCircle className="h-4 w-4 text-emerald-700" />
                        </a>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>
                  Mobile: {selected.mobile} · {selected.enquiryCount} total enquiries
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Customer Notes
                  </label>
                  <Textarea
                    value={selected.notes || ""}
                    onChange={(e) =>
                      setSelected({ ...selected, notes: e.target.value })
                    }
                    placeholder="Preferred pickup area, family travel preferences..."
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase text-muted-foreground">
                    Enquiry History ({selectedHistory.length})
                  </h3>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {selectedHistory.map((h) => (
                      <div
                        key={h.id}
                        className="rounded-xl border border-border bg-muted/40 p-3 text-xs flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-bold">
                            {h.referenceCode} · {h.pickup} → {h.destination}
                          </p>
                          <p className="text-muted-foreground">
                            {h.travelDate} · {h.passengers} guests · {h.vehiclePreference}
                          </p>
                        </div>
                        <Badge variant="outline">{h.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button type="button" disabled={saving} onClick={saveNotes}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save Notes
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
