import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/session";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { CACHE_TAGS, revalidatePublicTag } from "@/lib/data/repository";
import {
  driverSchema,
  gallerySchema,
  serviceSchema,
  testimonialSchema,
  tourSchema,
  vehicleSchema,
} from "@/lib/validations";

const COLLECTION_SCHEMAS: Record<string, z.ZodType> = {
  vehicles: vehicleSchema,
  tours: tourSchema,
  services: serviceSchema,
  drivers: driverSchema,
  testimonials: testimonialSchema,
  gallery: gallerySchema,
};

const COLLECTION_TAGS: Record<string, string | undefined> = {
  vehicles: CACHE_TAGS.vehicles,
  tours: CACHE_TAGS.tours,
  services: CACHE_TAGS.services,
  testimonials: CACHE_TAGS.testimonials,
  gallery: CACHE_TAGS.gallery,
};

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ collection: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection } = await context.params;
  const schema = COLLECTION_SCHEMAS[collection];
  if (!schema) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  }

  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      { error: "Firebase Admin is not configured." },
      { status: 503 }
    );
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  const ref = db.collection(collection).doc();
  const payload = {
    ...(parsed.data as Record<string, unknown>),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  await ref.set(payload);

  const tag = COLLECTION_TAGS[collection];
  if (tag) revalidatePublicTag(tag);

  return NextResponse.json({ ok: true, id: ref.id, item: { id: ref.id, ...payload } });
}
