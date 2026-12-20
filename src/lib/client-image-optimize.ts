const MAX_RAW_BYTES = 15 * 1024 * 1024; // 15 MB pre-processing cap
const TARGET_MAX_BYTES = 1.5 * 1024 * 1024; // ~1.5 MB post-processing target
const MAX_DIMENSION = 1920;

const ALLOWED_INPUT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export interface OptimizedImageResult {
  file: File;
  width: number;
  height: number;
  sizeBytes: number;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image. Please try a JPEG, PNG, or WebP photo."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Browser failed to encode WebP image."));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

export async function optimizeImageForUpload(
  rawFile: File
): Promise<OptimizedImageResult> {
  if (!rawFile.type.startsWith("image/") && !ALLOWED_INPUT_TYPES.has(rawFile.type)) {
    throw new Error("Please choose a valid JPEG, PNG, or WebP image file.");
  }

  if (rawFile.size > MAX_RAW_BYTES) {
    throw new Error("File exceeds 15 MB limit. Please select a smaller photo.");
  }

  const img = await loadImageElement(rawFile);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  if (!srcW || !srcH) {
    throw new Error("Image has invalid dimensions.");
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH));
  const outW = Math.max(1, Math.round(srcW * scale));
  const outH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas image processing is unavailable in this browser.");
  }

  ctx.drawImage(img, 0, 0, outW, outH);

  let bestBlob: Blob | null = null;
  for (const q of [0.82, 0.74, 0.66, 0.58, 0.5, 0.42]) {
    const blob = await canvasToBlob(canvas, "image/webp", q);
    bestBlob = blob;
    if (blob.size <= TARGET_MAX_BYTES) break;
  }

  if (!bestBlob) {
    throw new Error("Failed to optimize image.");
  }

  const baseName = rawFile.name.replace(/\.[^.]+$/, "") || "photo";
  const outFile = new File([bestBlob], `${baseName}.webp`, {
    type: "image/webp",
  });

  return {
    file: outFile,
    width: outW,
    height: outH,
    sizeBytes: outFile.size,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
