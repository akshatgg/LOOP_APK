"use client";

import { useState } from "react";
import { Shirt } from "lucide-react";
import { cn } from "@/lib/cn";

export interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
  fallbackLabel?: string;
}

export function ProductImage({
  src,
  alt,
  aspectClassName = "aspect-[4/5]",
  className,
  priority = false,
  fallbackLabel,
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-surface-muted",
        aspectClassName,
        className,
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src ?? ""}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailedSrc(src ?? null)}
          className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
        />
      ) : (
        <div
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-ink-subtle"
        >
          <Shirt className="h-7 w-7 opacity-60" strokeWidth={1.5} />
          {fallbackLabel ? (
            <span className="font-serif text-sm text-ink-muted">
              {fallbackLabel}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
