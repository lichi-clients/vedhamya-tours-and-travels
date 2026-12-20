import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, toAdminErrorResponse } from "@/lib/auth/session";
import { requireAdminFirestoreAsync } from "@/lib/firebase/admin";
import { adminEnquiryUpdateSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "TOKEN_INVALID", message: "Unauthorized", error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await requireAdminFirestoreAsync();

    const { id } = await context.params;
    const body = await req.json();
    const parsed = adminEnquiryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Invalid enquiry update";
      return NextResponse.json({ ok: false, message: msg, error: msg }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    await db
      .collection("enquiries")
      .doc(id)
      .set(
        {
          ...parsed.data,
          updatedAt: nowIso,
        },
        { merge: true }
      );

    return NextResponse.json({ ok: true, updatedAt: nowIso });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "TOKEN_INVALID", message: "Unauthorized", error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await requireAdminFirestoreAsync();

    const { id } = await context.params;
    await db.collection("enquiries").doc(id).delete();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}
