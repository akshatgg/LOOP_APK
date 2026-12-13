"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  caption?: string;
}

export function EditorialImage({
  src,
  alt,
  className,
  priority = false,
  caption,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[8px] border border-line bg-surface-muted",
        className,
      )}
    >
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full items-end bg-surface-muted p-5"
        >
          <p className="font-serif text-base text-ink-muted">
            {caption ?? alt}
          </p>
        </div>
      )}
    </div>
  );
}
