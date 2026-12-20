import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminServices } from "@/lib/data/repository";
import { ServicesManager } from "@/components/admin/services-manager";
import { AdminTableSkeleton } from "@/components/admin/admin-skeleton";

async function ServicesContent() {
  await connection();
  const { items } = await getAdminServices();
  return <ServicesManager initialServices={items} />;
}

export default function AdminServicesPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <ServicesContent />
    </Suspense>
  );
}
