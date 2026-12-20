import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, toAdminErrorResponse } from "@/lib/auth/session";
import {
  detectImageMimeFromMagicBytes,
  isAllowedUploadFolder,
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB server-side cap

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "TOKEN_INVALID", message: "Unauthorized", error: "Unauthorized" },
        { status: 401 }
      );
    }
    return NextResponse.json({ configured: isCloudinaryConfigured() });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { ok: false, code: "TOKEN_INVALID", message: "Unauthorized", error: "Unauthorized" },
        { status: 401 }
      );
    }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Image upload is not configured yet. Please paste an image path or URL below.",
      },
      { status: 503 }
    );
  }

  const rate = checkRateLimit(`upload:${session.email}`, 40, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many uploads in a short time. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return NextResponse.json(
      { error: "Upload request must be multipart/form-data." },
      { status: 400 }
    );
  }

  try {
    const formData = await req.formData();
    const folderRaw = String(formData.get("folder") || "").trim();
    if (!isAllowedUploadFolder(folderRaw)) {
      return NextResponse.json(
        { error: "Invalid upload folder." },
        { status: 400 }
      );
    }

    const fileEntries = formData.getAll("file");
    if (fileEntries.length !== 1 || !(fileEntries[0] instanceof File)) {
      return NextResponse.json(
        { error: "Please select a single image file to upload." },
        { status: 400 }
      );
    }

    const file = fileEntries[0];
    if (file.size <= 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image is too large (max 8 MB after optimization)." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const detectedMime = detectImageMimeFromMagicBytes(bytes);

    if (!detectedMime) {
      return NextResponse.json(
        {
          error:
            "Unsupported or invalid image file. Only genuine JPEG, PNG, and WebP images are allowed.",
        },
        { status: 400 }
      );
    }

    const result = await uploadImageToCloudinary({
      buffer: bytes,
      mimeType: detectedMime,
      folder: folderRaw,
    });

    return NextResponse.json({
      url: result.url,
      publicId: result.publicId,
      width: result.width,
      height: result.height,
    });
  } catch (err) {
    const message =
      err instanceof Error && err.message.includes("not configured")
        ? err.message
        : "Unable to upload image right now. Please try again.";
    return NextResponse.json({ ok: false, error: message, message }, { status: 500 });
  }
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}
