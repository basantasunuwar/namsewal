import Image from "next/image";
import type { Img } from "@/data/catalog";
import { cn } from "@/lib/utils";

/** Below this width a photo is shown at native size over a soft blurred backdrop. */
export const LOW_RES = 520;

/**
 * Fills its (relative, sized) parent. Sharp photos are cropped to cover;
 * low-resolution photos are never stretched past their native size.
 */
export default function ProductImage({
  image,
  sizes,
  className,
  priority,
  hoverZoom = true,
}: {
  image: Img;
  sizes: string;
  className?: string;
  priority?: boolean;
  hoverZoom?: boolean;
}) {
  const low = image.w < LOW_RES;
  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      {low ? (
        <>
          <Image
            src={image.src}
            alt=""
            fill
            sizes="64px"
            aria-hidden
            className="scale-125 object-cover opacity-60 blur-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-cocoa-950/10 to-cocoa-950/50" />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <Image
              src={image.src}
              alt={image.alt}
              width={image.w}
              height={image.h}
              sizes={`${image.w}px`}
              placeholder={image.blur ? "blur" : "empty"}
              blurDataURL={image.blur}
              priority={priority}
              className={cn(
                "max-h-full w-auto max-w-full rounded-xl object-contain shadow-2xl shadow-black/40 transition-transform duration-700 ease-out-expo",
                hoverZoom && "group-hover:scale-105",
              )}
              style={{ maxWidth: image.w, maxHeight: image.h }}
            />
          </div>
        </>
      ) : (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          placeholder={image.blur ? "blur" : "empty"}
          blurDataURL={image.blur}
          priority={priority}
          className={cn(
            "object-cover transition-transform duration-700 ease-out-expo",
            hoverZoom && "group-hover:scale-110",
          )}
        />
      )}
    </div>
  );
}
