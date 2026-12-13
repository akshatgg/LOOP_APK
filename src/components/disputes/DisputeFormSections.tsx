"use client";

import { useEffect, useMemo, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Option, OrderOut } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

const PRE_DELIVERY_STATUSES = new Set([
  "seller_confirmed",
  "ready_for_pickup",
  "picked_up",
  "in_transit",
]);
const PRE_DELIVERY_REASONS = new Set(["missing_order", "delivery_problem"]);
const POST_DELIVERY_REASONS = new Set([
  "not_as_described",
  "undisclosed_damage",
  "wrong_item",
  "delivery_problem",
]);

export function computeAllowedDisputeReasons(
  order: OrderOut,
  nowMs: number,
): Set<string> {
  if (order.role !== "buyer") return new Set();
  if (PRE_DELIVERY_STATUSES.has(order.status)) {
    return new Set(PRE_DELIVERY_REASONS);
  }
  if (order.status === "delivered") {
    const endsMs = order.protection_ends_at
      ? new Date(order.protection_ends_at).getTime()
      : null;
    if (endsMs === null || Number.isNaN(endsMs) || nowMs <= endsMs) {
      return new Set(POST_DELIVERY_REASONS);
    }
  }
  return new Set();
}

export function DisputeReasonSection({
  reasons,
  allowedReasons,
  selectedReason,
  onSelect,
}: {
  reasons: Option[];
  allowedReasons: Set<string>;
  selectedReason: string;
  onSelect: (value: string) => void;
}) {
  return (
    <section className="rounded-[8px] border border-line bg-surface p-5 sm:p-6">
      <Label required>What went wrong?</Label>
      <div role="radiogroup" aria-label="Reason" className="mt-3 space-y-2">
        {reasons.map((reason) => {
          const enabled = allowedReasons.has(reason.value);
          const checked = selectedReason === reason.value;
          return (
            <label
              key={reason.value}
              className={cn(
                "flex items-start gap-3 rounded-[4px] border px-3.5 py-3 text-sm transition-colors duration-150",
                !enabled
                  ? "cursor-not-allowed border-line bg-background/60 opacity-50"
                  : checked
                    ? "cursor-pointer border-sage bg-sage-soft/45"
                    : "cursor-pointer border-line bg-surface hover:border-line-strong",
              )}
            >
              <input
                type="radio"
                name="dispute_reason"
                value={reason.value}
                disabled={!enabled}
                checked={checked}
                onChange={() => onSelect(reason.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  checked
                    ? "border-sage bg-sage"
                    : "border-line-strong bg-surface",
                )}
              >
                {checked ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-surface" />
                ) : null}
              </span>
              <div className="min-w-0 flex-1">
                <span className="font-medium text-ink">{reason.label}</span>
                {!enabled ? (
                  <span className="block text-xs text-ink-muted">
                    {POST_DELIVERY_REASONS.has(reason.value)
                      ? "Available after delivery"
                      : "Available before delivery"}
                  </span>
                ) : null}
              </div>
            </label>
          );
        })}
      </div>
    </section>
  );
}

export function DisputePhotoPicker({
  files,
  photoNote,
  onFilesChange,
  onPhotoNoteChange,
}: {
  files: File[];
  photoNote: string;
  onFilesChange: (next: File[]) => void;
  onPhotoNoteChange: (note: string) => void;
}) {
  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const item of previews) {
        URL.revokeObjectURL(item.url);
      }
    };
  }, [previews]);

  const handleFilePick = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length === 0) return;
    onFilesChange([...files, ...picked].slice(0, 10));
    event.target.value = "";
  };

  return (
    <div className="border-t border-line pt-4">
      <Label htmlFor="dispute-photos">Photos (optional)</Label>
      <p className="mt-0.5 text-xs text-ink-muted">
        Clear photos of the packaging, tags, or any undisclosed damage help us
        review faster.
      </p>

      <div className="mt-3 flex flex-wrap gap-3">
        {previews.map((item, idx) => (
          <div
            key={`${item.file.name}-${idx}`}
            className="relative h-20 w-20 overflow-hidden rounded-[4px] border border-line bg-surface-muted"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.url}
              alt={`Evidence photo ${idx + 1}`}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              aria-label="Remove photo"
              onClick={() => onFilesChange(files.filter((_, i) => i !== idx))}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-surface"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {files.length < 10 ? (
          <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-[4px] border border-dashed border-line-strong bg-background/60 text-xs text-ink-muted hover:border-ink hover:text-ink">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
            <span>Add</span>
            <input
              id="dispute-photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFilePick}
              className="sr-only"
            />
          </label>
        ) : null}
      </div>

      {files.length > 0 ? (
        <div className="mt-3">
          <Label htmlFor="dispute-photo-note">Photo note (optional)</Label>
          <Input
            id="dispute-photo-note"
            maxLength={500}
            value={photoNote}
            onChange={(e) => onPhotoNoteChange(e.target.value)}
            placeholder="Briefly describe what the photo shows..."
            className="mt-1.5"
          />
        </div>
      ) : null}
    </div>
  );
}
