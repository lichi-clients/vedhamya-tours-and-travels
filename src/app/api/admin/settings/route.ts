import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, toAdminErrorResponse } from "@/lib/auth/session";
import { requireAdminFirestoreAsync } from "@/lib/firebase/admin";
import { CACHE_TAGS, revalidatePublicTag } from "@/lib/data/repository";
import { settingsSchema } from "@/lib/validations";

export async function PUT(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "TOKEN_INVALID", message: "Unauthorized", error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await requireAdminFirestoreAsync();

    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Invalid settings payload";
      return NextResponse.json({ ok: false, message: msg, error: msg }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    await db
      .collection("settings")
      .doc("site")
      .set({ ...parsed.data, updatedAt: nowIso }, { merge: true });

    revalidatePublicTag(CACHE_TAGS.settings);
    return NextResponse.json({ ok: true, updatedAt: nowIso });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}
