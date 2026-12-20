import Image from "next/image";
import { optimizeCloudinaryUrl } from "@/lib/image-url";
import { cn } from "@/lib/utils";
import type { ImageFitMode } from "@/lib/types";

interface SmartImageProps {
  src: string;
  alt: string;
  sizes: string;
  focalPoint?: string;
  imageFit?: ImageFitMode;
  priority?: boolean;
  className?: string;
}

/**
 * Renders a responsive fill Image with optional focal-point positioning and
 * blurred-backdrop `contain` framing so portrait or ultra-wide real photos
 * never lose faces, vehicle edges, or landmarks inside fixed-ratio cards.
 */
export function SmartImage({
  src,
  alt,
  sizes,
  focalPoint = "50% 50%",
  imageFit = "cover",
  priority = false,
  className,
}: SmartImageProps) {
  const optimizedSrc = optimizeCloudinaryUrl(src);

  if (imageFit === "contain") {
    return (
      <>
        <Image
          src={optimizedSrc}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="object-cover scale-110 blur-xl brightness-75 saturate-110"
        />
        <Image
          src={optimizedSrc}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes === "100vw" ? "(max-width: 768px) 100vw, 50vw" : sizes}
          style={{ objectPosition: focalPoint }}
          className={cn("object-contain relative z-[1]", className)}
        />
      </>
    );
  }

  return (
    <Image
      src={optimizedSrc}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      style={{ objectPosition: focalPoint }}
      className={cn("object-cover", className)}
    />
  );
}
