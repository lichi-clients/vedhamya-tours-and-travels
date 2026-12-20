import { Suspense } from "react";
import { connection } from "next/server";
import {
  getAdminGallery,
  getAdminSettings,
  getAdminTestimonials,
} from "@/lib/data/repository";
import { SettingsManager } from "@/components/admin/settings-manager";
import { AdminTableSkeleton } from "@/components/admin/admin-skeleton";

async function SettingsContent() {
  await connection();
  const [settingsRes, testimonialsRes, galleryRes] = await Promise.all([
    getAdminSettings(),
    getAdminTestimonials(),
    getAdminGallery(),
  ]);

  return (
    <SettingsManager
      initialSettings={settingsRes.settings}
      initialTestimonials={testimonialsRes.items}
      initialGallery={galleryRes.items}
    />
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
