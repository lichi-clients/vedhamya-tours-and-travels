import "server-only";
import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import {
  getAdminFirestoreAsync,
  isFirebaseAdminConfigured,
} from "@/lib/firebase/admin";
import { readSeedJson } from "@/lib/data/seed-loader";
import type {
  Customer,
  Driver,
  Enquiry,
  GalleryItem,
  Service,
  SiteSettings,
  Testimonial,
  Tour,
  Vehicle,
} from "@/lib/types";

export const CACHE_TAGS = {
  settings: "settings",
  vehicles: "fleet",
  tours: "tours",
  services: "services",
  testimonials: "testimonials",
  gallery: "gallery",
} as const;

const FIRESTORE_TIMEOUT_MS = 8000;

async function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Timed out waiting for ${label} (${FIRESTORE_TIMEOUT_MS}ms)`)),
          FIRESTORE_TIMEOUT_MS
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function serializeDoc<T>(id: string, data: Record<string, unknown>): T {
  const out: Record<string, unknown> = { id };
  for (const [k, v] of Object.entries(data)) {
    if (
      v &&
      typeof v === "object" &&
      "toDate" in v &&
      typeof (v as { toDate?: unknown }).toDate === "function"
    ) {
      out[k] = (v as { toDate: () => Date }).toDate().toISOString();
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

export function revalidatePublicTag(tag: string) {
  revalidateTag(tag, "max");
  revalidatePath("/");
  revalidatePath("/fleet");
  revalidatePath("/tours");
  revalidatePath("/services");
  revalidatePath("/explore");
  revalidatePath("/gallery");
  revalidatePath("/about");
  revalidatePath("/book");
}

// ============================================================================
// PUBLIC CACHED READS (ISR via 'use cache' + cacheTag + cacheLife)
// ============================================================================

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  const seed = readSeedJson<SiteSettings>("settings.json");
  const db = await getAdminFirestoreAsync().catch(() => null);
  if (!db) return seed;

  try {
    const snap = await withTimeout(
      db.collection("settings").doc("site").get(),
      "settings"
    );
    if (!snap.exists) return seed;
    return { ...seed, ...serializeDoc<SiteSettings>(snap.id, snap.data()!) };
  } catch {
    return seed;
  }
}

export async function getPublishedVehicles(): Promise<Vehicle[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.vehicles);

  const seed = readSeedJson<Vehicle[]>("vehicles.json");
  const db = await getAdminFirestoreAsync().catch(() => null);
  if (!db) {
    return seed
      .filter((v) => v.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  try {
    const snap = await withTimeout(
      db.collection("vehicles").where("published", "==", true).get(),
      "vehicles"
    );
    if (snap.empty) {
      return seed
        .filter((v) => v.published)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return snap.docs
      .map((d) => serializeDoc<Vehicle>(d.id, d.data()))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch {
    return seed
      .filter((v) => v.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

export async function getPublishedVehicleBySlug(
  slug: string
): Promise<Vehicle | null> {
  const list = await getPublishedVehicles();
  return list.find((v) => v.slug === slug) ?? null;
}

export async function getPublishedTours(): Promise<Tour[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.tours);

  const seed = readSeedJson<Tour[]>("tours.json");
  const db = await getAdminFirestoreAsync().catch(() => null);
  if (!db) {
    return seed
      .filter((t) => t.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  try {
    const snap = await withTimeout(
      db.collection("tours").where("published", "==", true).get(),
      "tours"
    );
    if (snap.empty) {
      return seed
        .filter((t) => t.published)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return snap.docs
      .map((d) => serializeDoc<Tour>(d.id, d.data()))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch {
    return seed
      .filter((t) => t.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

export async function getPublishedTourBySlug(slug: string): Promise<Tour | null> {
  const list = await getPublishedTours();
  return list.find((t) => t.slug === slug) ?? null;
}

export async function getPublishedServices(): Promise<Service[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.services);

  const seed = readSeedJson<Service[]>("services.json");
  const db = await getAdminFirestoreAsync().catch(() => null);
  if (!db) {
    return seed
      .filter((s) => s.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  try {
    const snap = await withTimeout(
      db.collection("services").where("published", "==", true).get(),
      "services"
    );
    if (snap.empty) {
      return seed
        .filter((s) => s.published)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return snap.docs
      .map((d) => serializeDoc<Service>(d.id, d.data()))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch {
    return seed
      .filter((s) => s.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

export async function getPublishedServiceBySlug(
  slug: string
): Promise<Service | null> {
  const list = await getPublishedServices();
  return list.find((s) => s.slug === slug) ?? null;
}

export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.testimonials);

  const seed = readSeedJson<Testimonial[]>("testimonials.json");
  const db = await getAdminFirestoreAsync().catch(() => null);
  if (!db) {
    return seed
      .filter((t) => t.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  try {
    const snap = await withTimeout(
      db.collection("testimonials").where("published", "==", true).get(),
      "testimonials"
    );
    if (snap.empty) {
      return seed
        .filter((t) => t.published)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return snap.docs
      .map((d) => serializeDoc<Testimonial>(d.id, d.data()))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch {
    return seed
      .filter((t) => t.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

export async function getPublishedGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.gallery);

  const seed = readSeedJson<GalleryItem[]>("gallery.json");
  const db = await getAdminFirestoreAsync().catch(() => null);
  if (!db) {
    return seed
      .filter((g) => g.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  try {
    const snap = await withTimeout(
      db.collection("gallery").where("published", "==", true).get(),
      "gallery"
    );
    if (snap.empty) {
      return seed
        .filter((g) => g.published)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return snap.docs
      .map((d) => serializeDoc<GalleryItem>(d.id, d.data()))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch {
    return seed
      .filter((g) => g.published)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

// ============================================================================
// ADMIN LIVE READS (Uncached, server-only; call connection() in Suspense boundary)
// ============================================================================

async function readCollectionLive<T extends { sortOrder?: number; createdAt?: string }>(
  collectionName: string,
  seedFile: string,
  sortBy: "sortOrder" | "createdAtDesc" = "sortOrder"
): Promise<{ items: T[]; usingSeedFallback: boolean }> {
  const db = await getAdminFirestoreAsync();
  if (!db) {
    const seed = readSeedJson<T[]>(seedFile);
    return { items: seed, usingSeedFallback: true };
  }

  const snap = await withTimeout(
    db.collection(collectionName).get(),
    `admin:${collectionName}`
  );
  const items = snap.docs.map((d) => serializeDoc<T>(d.id, d.data()));
  if (sortBy === "createdAtDesc") {
    items.sort((a, b) =>
      String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
    );
  } else {
    items.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  }
  return { items, usingSeedFallback: false };
}

export async function getAdminSettings(): Promise<{
  settings: SiteSettings;
  usingSeedFallback: boolean;
}> {
  const seed = readSeedJson<SiteSettings>("settings.json");
  const db = await getAdminFirestoreAsync();
  if (!db) return { settings: seed, usingSeedFallback: true };
  const snap = await withTimeout(
    db.collection("settings").doc("site").get(),
    "admin:settings"
  );
  if (!snap.exists) return { settings: seed, usingSeedFallback: false };
  return {
    settings: { ...seed, ...serializeDoc<SiteSettings>(snap.id, snap.data()!) },
    usingSeedFallback: false,
  };
}

export async function getAdminDashboardStats(): Promise<{
  newCount: number;
  pendingCount: number;
  confirmedCount: number;
  customersCount: number;
  publishedFleetCount: number;
  draftFleetCount: number;
  publishedToursCount: number;
}> {
  const db = await getAdminFirestoreAsync();
  if (!db) {
    const enquiries = readSeedJson<Enquiry[]>("enquiries.json");
    const vehicles = readSeedJson<Vehicle[]>("vehicles.json");
    const tours = readSeedJson<Tour[]>("tours.json");
    const customers = readSeedJson<Customer[]>("customers.json");
    return {
      newCount: enquiries.filter((e) => e.status === "New").length,
      pendingCount: enquiries.filter(
        (e) => e.status === "Contacted" || e.status === "Quoted"
      ).length,
      confirmedCount: enquiries.filter((e) => e.status === "Confirmed").length,
      customersCount: customers.length,
      publishedFleetCount: vehicles.filter((v) => v.published).length,
      draftFleetCount: vehicles.filter((v) => !v.published).length,
      publishedToursCount: tours.filter((t) => t.published).length,
    };
  }

  const enqCol = db.collection("enquiries");
  const vehCol = db.collection("vehicles");
  const tourCol = db.collection("tours");
  const custCol = db.collection("customers");

  const [
    newSnap,
    contactedSnap,
    quotedSnap,
    confirmedSnap,
    custSnap,
    pubFleetSnap,
    draftFleetSnap,
    pubTourSnap,
  ] = await withTimeout(
    Promise.all([
      enqCol.where("status", "==", "New").count().get(),
      enqCol.where("status", "==", "Contacted").count().get(),
      enqCol.where("status", "==", "Quoted").count().get(),
      enqCol.where("status", "==", "Confirmed").count().get(),
      custCol.count().get(),
      vehCol.where("published", "==", true).count().get(),
      vehCol.where("published", "==", false).count().get(),
      tourCol.where("published", "==", true).count().get(),
    ]),
    "admin:dashboard-counts"
  );

  return {
    newCount: newSnap.data().count,
    pendingCount: contactedSnap.data().count + quotedSnap.data().count,
    confirmedCount: confirmedSnap.data().count,
    customersCount: custSnap.data().count,
    publishedFleetCount: pubFleetSnap.data().count,
    draftFleetCount: draftFleetSnap.data().count,
    publishedToursCount: pubTourSnap.data().count,
  };
}

export async function getAdminRecentEnquiries(limitCount = 8): Promise<Enquiry[]> {
  const db = await getAdminFirestoreAsync();
  if (!db) {
    return readSeedJson<Enquiry[]>("enquiries.json").slice(0, limitCount);
  }

  const snap = await withTimeout(
    db
      .collection("enquiries")
      .orderBy("createdAt", "desc")
      .limit(limitCount)
      .select(
        "referenceCode",
        "name",
        "mobile",
        "pickup",
        "destination",
        "travelDate",
        "passengers",
        "vehiclePreference",
        "status",
        "quotedAmount",
        "createdAt"
      )
      .get(),
    "admin:recent-enquiries"
  );

  return snap.docs.map((d) => serializeDoc<Enquiry>(d.id, d.data()));
}

export async function getAdminVehicles() {
  return readCollectionLive<Vehicle>("vehicles", "vehicles.json", "sortOrder");
}

export async function getAdminTours() {
  return readCollectionLive<Tour>("tours", "tours.json", "sortOrder");
}

export async function getAdminServices() {
  return readCollectionLive<Service>("services", "services.json", "sortOrder");
}

export async function getAdminEnquiries(limitCount = 200): Promise<{
  items: Enquiry[];
  usingSeedFallback: boolean;
}> {
  const db = await getAdminFirestoreAsync();
  if (!db) {
    return {
      items: readSeedJson<Enquiry[]>("enquiries.json"),
      usingSeedFallback: true,
    };
  }

  const snap = await withTimeout(
    db
      .collection("enquiries")
      .orderBy("createdAt", "desc")
      .limit(limitCount)
      .get(),
    "admin:enquiries"
  );

  return {
    items: snap.docs.map((d) => serializeDoc<Enquiry>(d.id, d.data())),
    usingSeedFallback: false,
  };
}

export async function getAdminCustomers() {
  const res = await readCollectionLive<Customer>(
    "customers",
    "customers.json",
    "createdAtDesc"
  );
  res.items.sort((a, b) =>
    String(b.lastEnquiryAt ?? "").localeCompare(String(a.lastEnquiryAt ?? ""))
  );
  return res;
}

export async function getAdminDrivers() {
  return readCollectionLive<Driver>("drivers", "drivers.json", "createdAtDesc");
}

export async function getAdminTestimonials() {
  return readCollectionLive<Testimonial>(
    "testimonials",
    "testimonials.json",
    "sortOrder"
  );
}

export async function getAdminGallery() {
  return readCollectionLive<GalleryItem>("gallery", "gallery.json", "sortOrder");
}

export { isFirebaseAdminConfigured };
