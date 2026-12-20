import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminCustomers, getAdminEnquiries } from "@/lib/data/repository";
import { CustomersManager } from "@/components/admin/customers-manager";
import { AdminTableSkeleton } from "@/components/admin/admin-skeleton";

async function CustomersContent() {
  await connection();
  const [customersRes, enquiriesRes] = await Promise.all([
    getAdminCustomers(),
    getAdminEnquiries(),
  ]);

  return (
    <CustomersManager
      initialCustomers={customersRes.items}
      enquiries={enquiriesRes.items}
    />
  );
}

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <CustomersContent />
    </Suspense>
  );
}
