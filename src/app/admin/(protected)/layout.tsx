import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminShellSkeleton } from "@/components/admin/admin-skeleton";

async function ProtectedAdminContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const session = await requireAdminSession();
  return <AdminShell adminEmail={session.email}>{children}</AdminShell>;
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <ProtectedAdminContent>{children}</ProtectedAdminContent>
    </Suspense>
  );
}
