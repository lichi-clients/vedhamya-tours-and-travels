import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminVehicles } from "@/lib/data/repository";
import { FleetManager } from "@/components/admin/fleet-manager";
import { AdminTableSkeleton } from "@/components/admin/admin-skeleton";

async function FleetContent() {
  await connection();
  const { items } = await getAdminVehicles();
  return <FleetManager initialVehicles={items} />;
}

export default function AdminFleetPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <FleetContent />
    </Suspense>
  );
}
