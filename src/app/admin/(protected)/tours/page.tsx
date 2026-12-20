import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminTours } from "@/lib/data/repository";
import { ToursManager } from "@/components/admin/tours-manager";
import { AdminTableSkeleton } from "@/components/admin/admin-skeleton";

async function ToursContent() {
  await connection();
  const { items } = await getAdminTours();
  return <ToursManager initialTours={items} />;
}

export default function AdminToursPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <ToursContent />
    </Suspense>
  );
}
