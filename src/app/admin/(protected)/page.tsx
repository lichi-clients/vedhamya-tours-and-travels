import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  Inbox,
  MessageSquareText,
  Users,
} from "lucide-react";
import {
  getAdminDashboardStats,
  getAdminRecentEnquiries,
} from "@/lib/data/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  KpisSkeleton,
  RecentListSkeleton,
} from "@/components/admin/admin-skeleton";

async function DashboardKpis() {
  await connection();
  const stats = await getAdminDashboardStats();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5">
        <Button asChild variant="default" size="sm">
          <Link href="/admin/enquiries">
            <MessageSquareText className="h-4 w-4" />
            Manage Enquiries
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/fleet">
            <Car className="h-4 w-4" />
            Fleet ({stats.publishedFleetCount} live / {stats.draftFleetCount} drafts)
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              New Enquiries
            </CardTitle>
            <Inbox className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">
              {stats.newCount}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting first response
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Pending / Quoted
            </CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">
              {stats.pendingCount}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Contacted or fare quoted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Confirmed Trips
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">
              {stats.confirmedCount}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Manually confirmed bookings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">
              Customers &amp; Tours
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-foreground">
              {stats.customersCount}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.publishedToursCount} published tour packages
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

async function RecentEnquiriesWidget() {
  await connection();
  const recent = await getAdminRecentEnquiries(8);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <CardTitle>Recent Enquiries</CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            Latest quote requests submitted via website or quick-quote form
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/enquiries">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="pt-4">
        {recent.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <CalendarCheck className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="text-sm font-semibold text-foreground">
              No enquiries logged yet
            </p>
            <p className="text-xs text-muted-foreground">
              New customer enquiries submitted on the public site will appear here
              automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recent.map((enq) => (
              <div
                key={enq.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-foreground">
                      {enq.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({enq.mobile})
                    </span>
                    <Badge
                      variant={
                        enq.status === "Confirmed"
                          ? "success"
                          : enq.status === "New"
                            ? "accent"
                            : "secondary"
                      }
                    >
                      {enq.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {enq.pickup} → {enq.destination} · {enq.travelDate} ·{" "}
                    {enq.passengers} guests · {enq.vehiclePreference}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {enq.quotedAmount ? (
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
                      Quote: {enq.quotedAmount}
                    </span>
                  ) : null}
                  <Button asChild variant="outline" size="sm">
                    <Link href="/admin/enquiries">Open</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
          Operations Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage enquiries, manual booking confirmations, fleet, tours, and site content.
        </p>
      </div>

      <Suspense fallback={<KpisSkeleton />}>
        <DashboardKpis />
      </Suspense>

      <Suspense fallback={<RecentListSkeleton />}>
        <RecentEnquiriesWidget />
      </Suspense>
    </div>
  );
}
