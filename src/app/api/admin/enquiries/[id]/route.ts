import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/session";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { adminEnquiryUpdateSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      { error: "Firebase Admin is not configured in environment variables." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = adminEnquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid enquiry update" },
      { status: 400 }
    );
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
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  await db.collection("enquiries").doc(id).delete();
  return NextResponse.json({ ok: true });
}
