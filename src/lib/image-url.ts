/**
 * Inserts Cloudinary automatic format & quality transformation (`f_auto,q_auto`)
 * at render time only (never mutates stored URLs). Non-Cloudinary paths/URLs
 * are returned untouched.
 */
export function optimizeCloudinaryUrl(src: string): string {
  if (!src) return src;
  if (!src.startsWith("https://res.cloudinary.com/")) return src;
  const marker = "/image/upload/";
  const idx = src.indexOf(marker);
  if (idx === -1) return src;
  const after = src.slice(idx + marker.length);
  if (after.startsWith("f_auto") || after.startsWith("q_auto")) {
    return src;
  }
  return `${src.slice(0, idx + marker.length)}f_auto,q_auto/${after}`;
}
