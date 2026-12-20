import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, toAdminErrorResponse } from "@/lib/auth/session";
import { requireAdminFirestoreAsync } from "@/lib/firebase/admin";
import { CACHE_TAGS, revalidatePublicTag } from "@/lib/data/repository";
import {
  driverSchema,
  gallerySchema,
  serviceSchema,
  testimonialSchema,
  tourSchema,
  vehicleSchema,
} from "@/lib/validations";

const customerNotesSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const COLLECTION_SCHEMAS: Record<string, z.ZodType> = {
  vehicles: vehicleSchema,
  tours: tourSchema,
  services: serviceSchema,
  drivers: driverSchema,
  testimonials: testimonialSchema,
  gallery: gallerySchema,
  customers: customerNotesSchema,
};

const COLLECTION_TAGS: Record<string, string | undefined> = {
  vehicles: CACHE_TAGS.vehicles,
  tours: CACHE_TAGS.tours,
  services: CACHE_TAGS.services,
  testimonials: CACHE_TAGS.testimonials,
  gallery: CACHE_TAGS.gallery,
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ collection: string; id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "TOKEN_INVALID", message: "Unauthorized", error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { collection, id } = await context.params;
    const schema = COLLECTION_SCHEMAS[collection];
    if (!schema) {
      return NextResponse.json({ ok: false, error: "Unknown collection" }, { status: 404 });
    }

    const db = await requireAdminFirestoreAsync();

    const body = await req.json();
    // Allow partial updates for quick publish toggles while still validating fields
    const partialSchema =
      schema instanceof z.ZodObject ? schema.partial() : schema;
    const parsed = partialSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Validation failed";
      return NextResponse.json({ ok: false, message: msg, error: msg }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    await db
      .collection(collection)
      .doc(id)
      .set({ ...(parsed.data as Record<string, unknown>), updatedAt: nowIso }, { merge: true });

    const tag = COLLECTION_TAGS[collection];
    if (tag) revalidatePublicTag(tag);

    return NextResponse.json({ ok: true, updatedAt: nowIso });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ collection: string; id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "TOKEN_INVALID", message: "Unauthorized", error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { collection, id } = await context.params;
    if (!COLLECTION_SCHEMAS[collection]) {
      return NextResponse.json({ ok: false, error: "Unknown collection" }, { status: 404 });
    }

    const db = await requireAdminFirestoreAsync();

    await db.collection(collection).doc(id).delete();

    const tag = COLLECTION_TAGS[collection];
    if (tag) revalidatePublicTag(tag);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}
