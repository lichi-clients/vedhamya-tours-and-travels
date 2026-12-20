import { Suspense } from "react";
import { connection } from "next/server";
import {
  getAdminDrivers,
  getAdminEnquiries,
  getAdminVehicles,
} from "@/lib/data/repository";
import { EnquiriesManager } from "@/components/admin/enquiries-manager";
import { AdminTableSkeleton } from "@/components/admin/admin-skeleton";

async function EnquiriesContent() {
  await connection();
  const [enquiriesRes, vehiclesRes, driversRes] = await Promise.all([
    getAdminEnquiries(),
    getAdminVehicles(),
    getAdminDrivers(),
  ]);

  return (
    <EnquiriesManager
      initialEnquiries={enquiriesRes.items}
      vehicles={vehiclesRes.items}
      drivers={driversRes.items}
    />
  );
}

export default function AdminEnquiriesPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <EnquiriesContent />
    </Suspense>
  );
}
