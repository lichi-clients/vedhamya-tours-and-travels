import "server-only";
import { createHash } from "node:crypto";

export const ALLOWED_UPLOAD_FOLDERS = [
  "vehicles",
  "tours",
  "services",
  "gallery",
  "settings",
] as const;

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

export function isAllowedUploadFolder(folder: string): folder is UploadFolder {
  return (ALLOWED_UPLOAD_FOLDERS as readonly string[]).includes(folder);
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

/**
 * Validates actual file magic bytes so renamed non-images (.exe, .pdf, .html, .svg)
 * are strictly rejected regardless of extension or declared MIME type.
 */
export function detectImageMimeFromMagicBytes(
  bytes: Uint8Array
): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export function computeCloudinarySignature(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

export async function uploadImageToCloudinary(opts: {
  buffer: Uint8Array;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  folder: UploadFolder;
}): Promise<{
  url: string;
  publicId: string;
  width: number;
  height: number;
}> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not configured");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const fullFolder = `vedhamya/${opts.folder}`;
  const signature = computeCloudinarySignature(
    { folder: fullFolder, timestamp },
    apiSecret
  );

  const ext =
    opts.mimeType === "image/webp"
      ? "webp"
      : opts.mimeType === "image/png"
        ? "png"
        : "jpg";

  const form = new FormData();
  const arrayCopy = new Uint8Array(opts.buffer);
  form.append(
    "file",
    new Blob([arrayCopy], { type: opts.mimeType }),
    `upload.${ext}`
  );
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", fullFolder);
  form.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    cloudName
  )}/image/upload`;

  const response = await fetch(endpoint, {
    method: "POST",
    body: form,
  });

  if (!response.ok) {
    throw new Error("Cloud image upload failed. Please try again.");
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
  };

  if (!data.secure_url || !data.public_id) {
    throw new Error("Unexpected upload response.");
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width ?? 0,
    height: data.height ?? 0,
  };
}
