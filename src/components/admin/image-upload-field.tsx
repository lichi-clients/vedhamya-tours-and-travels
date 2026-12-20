"use client";

import * as React from "react";
import Image from "next/image";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Crosshair,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_UNAUTHORIZED_EVENT, adminFetch } from "@/lib/admin-fetch";
import {
  formatBytes,
  optimizeImageForUpload,
} from "@/lib/client-image-optimize";
import { optimizeCloudinaryUrl } from "@/lib/image-url";
import { cn } from "@/lib/utils";

export type UploadFolder =
  | "vehicles"
  | "tours"
  | "services"
  | "gallery"
  | "settings";

export interface UploadedImageInfo {
  url: string;
  width: number;
  height: number;
  originalName: string;
}

interface ImageUploadFieldProps {
  value: string;
  onChange: (value: string) => void;
  folder: UploadFolder;
  focalPoint?: string;
  onFocalPointChange?: (fp: string) => void;
  required?: boolean;
  label?: string;
  multiple?: boolean;
  onMultiUploaded?: (items: UploadedImageInfo[]) => void;
  helperText?: string;
}

let cachedUploadConfigured: boolean | null = null;

function parseFocalCoords(fp?: string): { x: number; y: number } {
  if (!fp) return { x: 50, y: 50 };
  const matches = fp.match(/(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/);
  if (!matches) return { x: 50, y: 50 };
  return {
    x: Math.min(100, Math.max(0, Number(matches[1]))),
    y: Math.min(100, Math.max(0, Number(matches[2]))),
  };
}

function uploadWithProgress(
  file: File,
  folder: UploadFolder,
  onProgress: (pct: number) => void
): Promise<{ url: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.withCredentials = true;

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status === 401 || xhr.status === 403) {
        toast.error("Session expired, please sign in again");
        window.dispatchEvent(new CustomEvent(ADMIN_UNAUTHORIZED_EVENT));
        reject(new Error("Session expired, please sign in again."));
        return;
      }
      try {
        const json = JSON.parse(xhr.responseText || "{}") as {
          url?: string;
          width?: number;
          height?: number;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && json.url) {
          resolve({
            url: json.url,
            width: json.width ?? 0,
            height: json.height ?? 0,
          });
        } else {
          reject(new Error(json.error || "Upload failed. Please retry."));
        }
      } catch {
        reject(new Error("Upload failed. Please retry."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading image. Please retry."));
    };

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    xhr.send(formData);
  });
}

export function ImageUploadField({
  value,
  onChange,
  folder,
  focalPoint,
  onFocalPointChange,
  required = false,
  label = "Image",
  multiple = false,
  onMultiUploaded,
  helperText,
}: ImageUploadFieldProps) {
  const inputId = React.useId();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const previewBoxRef = React.useRef<HTMLDivElement>(null);

  const [uploadConfigured, setUploadConfigured] = React.useState<boolean | null>(
    cachedUploadConfigured
  );
  const [showAdvanced, setShowAdvanced] = React.useState(
    cachedUploadConfigured === false
  );
  const [draggingOver, setDraggingOver] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [progressPct, setProgressPct] = React.useState(0);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [lastFiles, setLastFiles] = React.useState<File[] | null>(null);
  const [metaInfo, setMetaInfo] = React.useState<{
    width: number;
    height: number;
    sizeBytes: number;
  } | null>(null);
  const [draggingFocal, setDraggingFocal] = React.useState(false);

  React.useEffect(() => {
    if (cachedUploadConfigured !== null) {
      return;
    }
    let active = true;
    adminFetch("/api/admin/upload")
      .then((res) => (res.ok ? res.json() : { configured: false }))
      .then((data: { configured?: boolean }) => {
        const ok = Boolean(data.configured);
        cachedUploadConfigured = ok;
        if (active) {
          setUploadConfigured(ok);
          if (!ok) setShowAdvanced(true);
        }
      })
      .catch(() => {
        if (active) {
          setUploadConfigured(false);
          setShowAdvanced(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function processAndUploadFiles(files: File[]) {
    if (files.length === 0) return;
    setLastFiles(files);
    setErrorMsg(null);
    setUploading(true);
    setProgressPct(5);

    try {
      const selected = multiple ? files : [files[0]!];
      const uploadedItems: UploadedImageInfo[] = [];

      for (let i = 0; i < selected.length; i++) {
        const raw = selected[i]!;
        const optimized = await optimizeImageForUpload(raw);
        setMetaInfo({
          width: optimized.width,
          height: optimized.height,
          sizeBytes: optimized.sizeBytes,
        });

        const uploaded = await uploadWithProgress(
          optimized.file,
          folder,
          (pct) => {
            const overall = Math.round(
              ((i + pct / 100) / selected.length) * 100
            );
            setProgressPct(overall);
          }
        );

        uploadedItems.push({
          url: uploaded.url,
          width: uploaded.width || optimized.width,
          height: uploaded.height || optimized.height,
          originalName: raw.name.replace(/\.[^.]+$/, ""),
        });
      }

      if (multiple && onMultiUploaded) {
        onMultiUploaded(uploadedItems);
        toast.success(
          `${uploadedItems.length} image${uploadedItems.length > 1 ? "s" : ""} uploaded`
        );
      } else if (uploadedItems[0]) {
        onChange(uploadedItems[0].url);
        toast.success("Image optimized & uploaded");
      }
      setLastFiles(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Upload failed. Please retry.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      setProgressPct(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function updateFocalFromPointer(clientX: number, clientY: number) {
    if (!onFocalPointChange || !previewBoxRef.current) return;
    const rect = previewBoxRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.round(
      Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    );
    const y = Math.round(
      Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100))
    );
    onFocalPointChange(`${x}% ${y}%`);
  }

  const focalCoords = parseFocalCoords(focalPoint);
  const previewSrc = value ? optimizeCloudinaryUrl(value) : "";

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-muted/25 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-bold uppercase tracking-wide text-muted-foreground"
        >
          {label} {required ? "*" : ""}
        </label>
        {metaInfo ? (
          <span className="text-[11px] font-medium text-muted-foreground">
            {metaInfo.width}×{metaInfo.height}px · {formatBytes(metaInfo.sizeBytes)} WebP
          </span>
        ) : null}
      </div>

      {uploadConfigured === false ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            Image upload is not configured yet. Paste an image path/URL below.
          </span>
        </div>
      ) : null}

      {/* Hidden file input (camera + gallery friendly on mobile: no forced capture attribute) */}
      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          const list = e.target.files ? Array.from(e.target.files) : [];
          if (list.length > 0) void processAndUploadFiles(list);
        }}
      />

      {/* Preview + Focal Point Picker OR Drop Zone */}
      {previewSrc ? (
        <div className="space-y-2.5">
          <div
            ref={previewBoxRef}
            onPointerDown={(e) => {
              if (!onFocalPointChange) return;
              setDraggingFocal(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFocalFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingFocal) return;
              updateFocalFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => setDraggingFocal(false)}
            className={cn(
              "relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-muted select-none",
              onFocalPointChange ? "cursor-crosshair touch-none" : ""
            )}
          >
            <Image
              src={previewSrc}
              alt="Selected image preview"
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 600px"
              style={{ objectPosition: focalPoint || "50% 50%" }}
              className="object-cover"
            />
            {onFocalPointChange ? (
              <>
                <span
                  aria-hidden="true"
                  style={{
                    left: `${focalCoords.x}%`,
                    top: `${focalCoords.y}%`,
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full border-2 border-white bg-accent/85 shadow-md flex items-center justify-center"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
                <span className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white inline-flex items-center gap-1">
                  <Crosshair className="h-3 w-3 text-amber-300" />
                  Click or drag to set focal point ({focalPoint || "50% 50%"})
                </span>
              </>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={uploading || uploadConfigured === false}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {multiple ? "Upload More" : "Replace Image"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => {
                onChange("");
                setMetaInfo(null);
              }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (uploadConfigured !== false) setDraggingOver(true);
          }}
          onDragLeave={() => setDraggingOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDraggingOver(false);
            if (uploadConfigured === false) return;
            const list = e.dataTransfer.files
              ? Array.from(e.dataTransfer.files)
              : [];
            if (list.length > 0) void processAndUploadFiles(list);
          }}
          className={cn(
            "rounded-xl border-2 border-dashed p-5 text-center transition-colors space-y-3",
            draggingOver
              ? "border-primary bg-primary/5"
              : "border-border bg-card/70"
          )}
        >
          <div className="mx-auto h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <ImagePlus className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              {multiple
                ? "Upload one or more photos"
                : "Upload a photo from your device"}
            </p>
            <p className="text-xs text-muted-foreground">
              JPEG, PNG, or WebP up to 15 MB — automatically resized &amp; converted to WebP
            </p>
          </div>
          <Button
            type="button"
            variant="accent"
            size="default"
            disabled={uploading || uploadConfigured === false}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading {progressPct}%...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                {multiple ? "Upload Images" : "Upload Image"}
              </>
            )}
          </Button>
        </div>
      )}

      {uploading ? (
        <div className="space-y-1" role="status" aria-live="polite">
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-accent transition-all duration-150"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
          <p className="text-[11px] font-medium text-muted-foreground">
            Optimizing &amp; uploading... {progressPct}%
          </p>
        </div>
      ) : null}

      {errorMsg ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          {lastFiles ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void processAndUploadFiles(lastFiles)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          ) : null}
        </div>
      ) : null}

      {helperText ? (
        <p className="text-[11px] text-muted-foreground">{helperText}</p>
      ) : null}

      {/* Collapsible Advanced manual path/URL + raw focal point */}
      <div className="pt-1 border-t border-border/60">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          {showAdvanced ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
          Advanced: use an image path or URL instead
        </button>

        {showAdvanced ? (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={cn("space-y-1", !onFocalPointChange && "sm:col-span-2")}>
              <label className="text-[11px] font-bold uppercase text-muted-foreground">
                Image Path or URL {required ? "*" : ""}
              </label>
              <Input
                required={required}
                placeholder="/media/photos/... or https://res.cloudinary.com/..."
                value={value}
                onChange={(e) => onChange(e.target.value)}
              />
            </div>

            {onFocalPointChange ? (
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase text-muted-foreground">
                  Raw Focal Point
                </label>
                <Input
                  placeholder="50% 50%"
                  value={focalPoint || ""}
                  onChange={(e) => onFocalPointChange(e.target.value)}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
