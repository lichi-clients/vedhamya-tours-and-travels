import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/session";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { CACHE_TAGS, revalidatePublicTag } from "@/lib/data/repository";
import { settingsSchema } from "@/lib/validations";

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      { error: "Firebase Admin is not configured." },
      { status: 503 }
    );
  }

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings payload" },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  await db
    .collection("settings")
    .doc("site")
    .set({ ...parsed.data, updatedAt: nowIso }, { merge: true });

  revalidatePublicTag(CACHE_TAGS.settings);
  return NextResponse.json({ ok: true, updatedAt: nowIso });
}
