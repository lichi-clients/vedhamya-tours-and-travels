import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminDrivers } from "@/lib/data/repository";
import { DriversManager } from "@/components/admin/drivers-manager";
import { AdminTableSkeleton } from "@/components/admin/admin-skeleton";

async function DriversContent() {
  await connection();
  const { items } = await getAdminDrivers();
  return <DriversManager initialDrivers={items} />;
}

export default function AdminDriversPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <DriversContent />
    </Suspense>
  );
}
