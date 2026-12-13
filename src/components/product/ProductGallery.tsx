"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Shirt } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ImageOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

const IMAGE_KIND_LABELS: Record<string, string> = {
  front: "Front",
  back: "Back",
  label: "Label",
  defect: "Flaw close-up",
  detail: "Detail",
};

export function formatImageKindLabel(kind: string): string {
  return IMAGE_KIND_LABELS[kind] ?? kind;
}

export interface ProductGalleryProps {
  images: ImageOut[];
  title: string;
  isSample?: boolean;
}

export function ProductGallery({
  images,
  title,
  isSample = false,
}: ProductGalleryProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const sortedImages = [...images].sort((a, b) => a.position - b.position);

  const scrollToIndex = useCallback((index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const bounded = Math.max(0, Math.min(index, sortedImages.length - 1));
    setActiveIndex(bounded);
    el.scrollTo({
      left: bounded * el.clientWidth,
      behavior: "smooth",
    });
  }, [sortedImages.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== activeIndex && next >= 0 && next < sortedImages.length) {
      setActiveIndex(next);
    }
  };

  if (sortedImages.length === 0) {
    return (
      <div className="space-y-3">
        <div className="relative flex aspect-[4/5] w-full flex-col items-center justify-center rounded-[8px] border border-line bg-surface-muted text-ink-subtle">
          <Shirt className="h-10 w-10 opacity-60" strokeWidth={1.5} />
          <p className="mt-2 font-serif text-sm text-ink-muted">
            No photos uploaded yet
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-[8px] border border-line bg-surface-muted">
        {isSample ? (
          <div className="pointer-events-none absolute left-3 top-3 z-10">
            <Badge
              variant="outline"
              className="border-line-strong bg-surface/90 text-[11px] text-ink-muted"
            >
              Sample listing
            </Badge>
          </div>
        ) : null}

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto no-scrollbar"
          role="region"
          aria-label={`${title} photos`}
        >
          {sortedImages.map((img, idx) => (
            <div
              key={img.id}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-surface-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={`${title} — ${formatImageKindLabel(img.kind)}`}
                loading={idx === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-3 left-3 rounded-[4px] border border-line bg-surface/90 px-2.5 py-1 text-xs font-medium text-ink transition-opacity duration-150 md:opacity-0 md:group-hover:opacity-100">
                {formatImageKindLabel(img.kind)}
              </span>
            </div>
          ))}
        </div>

        {sortedImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[4px] border border-line bg-surface/90 text-ink transition-opacity duration-150 hover:bg-surface disabled:pointer-events-none disabled:opacity-0 md:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === sortedImages.length - 1}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[4px] border border-line bg-surface/90 text-ink transition-opacity duration-150 hover:bg-surface disabled:pointer-events-none disabled:opacity-0 md:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <span className="pointer-events-none absolute bottom-3 right-3 rounded-[4px] border border-line bg-surface/90 px-2 py-0.5 text-xs font-medium tabular-nums text-ink-muted">
              {activeIndex + 1} / {sortedImages.length}
            </span>
          </>
        ) : null}
      </div>

      {/* Thumbnails */}
      {sortedImages.length > 1 ? (
        <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {sortedImages.map((img, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-label={`View ${formatImageKindLabel(img.kind)} photo`}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "group/thumb relative w-16 shrink-0 overflow-hidden rounded-[4px] border bg-surface-muted transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:w-20",
                  active
                    ? "border-ink ring-1 ring-ink"
                    : "border-line hover:border-line-strong",
                )}
              >
                <div className="aspect-[4/5] w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={formatImageKindLabel(img.kind)}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="block truncate border-t border-line bg-surface px-1 py-0.5 text-center text-[10px] font-medium text-ink-muted">
                  {formatImageKindLabel(img.kind)}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {isSample ? (
        <p className="text-xs text-ink-muted">
          Sample listing from a demo wardrobe to preview how LOOP works.
        </p>
      ) : null}
    </div>
  );
}
