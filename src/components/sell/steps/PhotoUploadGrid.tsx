"use client";

import { Trash2 } from "lucide-react";
import { IMAGE_KIND_OPTIONS } from "@/lib/sell-wizard";
import type { ImageOut } from "@/lib/types";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";

export interface PendingUpload {
  id: string;
  previewUrl: string;
  kind: string;
}

export interface PhotoUploadGridProps {
  images: ImageOut[];
  pendingUploads: PendingUpload[];
  busyImageId: string | null;
  onChangeKind: (imageId: string, nextKind: string) => void;
  onDelete: (imageId: string) => void;
}

export function PhotoUploadGrid({
  images,
  pendingUploads,
  busyImageId,
  onChangeKind,
  onDelete,
}: PhotoUploadGridProps) {
  if (images.length === 0 && pendingUploads.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((img) => {
        const busy = busyImageId === img.id;
        return (
          <div
            key={img.id}
            className="overflow-hidden rounded-[8px] border border-line bg-surface"
          >
            <div className="relative aspect-[4/5] bg-surface-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={`${img.kind} photo`}
                className="h-full w-full object-cover"
              />
              {busy ? (
                <div className="absolute inset-0 flex items-center justify-center bg-surface/75">
                  <Spinner size="md" />
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => onDelete(img.id)}
                disabled={busy}
                aria-label="Delete photo"
                className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-[4px] border border-line bg-surface/90 text-ink hover:border-danger hover:text-danger disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="p-2">
              <label htmlFor={`kind-${img.id}`} className="sr-only">
                Photo type
              </label>
              <Select
                id={`kind-${img.id}`}
                value={img.kind}
                disabled={busy}
                onChange={(e) => onChangeKind(img.id, e.target.value)}
              >
                {IMAGE_KIND_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        );
      })}

      {pendingUploads.map((pending) => (
        <div
          key={pending.id}
          className="overflow-hidden rounded-[8px] border border-line bg-surface"
        >
          <div className="relative aspect-[4/5] bg-surface-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pending.previewUrl}
              alt="Uploading preview"
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface/50">
              <Spinner size="md" />
              <span className="text-xs font-medium text-ink">Uploading...</span>
            </div>
          </div>
          <div className="p-2 text-xs text-ink-muted">
            {IMAGE_KIND_OPTIONS.find((k) => k.value === pending.kind)?.label ??
              pending.kind}
          </div>
        </div>
      ))}
    </div>
  );
}
