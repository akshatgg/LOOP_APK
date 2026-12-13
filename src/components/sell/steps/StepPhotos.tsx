"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, Upload } from "lucide-react";
import {
  deleteListingImage,
  patchListing,
  patchListingImage,
  uploadListingImage,
} from "@/lib/api/listings";
import { cn } from "@/lib/cn";
import { IMAGE_KIND_OPTIONS } from "@/lib/sell-wizard";
import type { ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Checkbox } from "@/components/ui/Checkbox";
import { Select } from "@/components/ui/Select";
import { WizardBottomBar } from "../WizardBottomBar";
import { PhotoUploadGrid, type PendingUpload } from "./PhotoUploadGrid";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export interface StepPhotosProps {
  product: ProductDetailOut;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepPhotos({
  product,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepPhotosProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedKind, setSelectedKind] = useState<string>("front");
  const [labelUnavailable, setLabelUnavailable] = useState(
    product.condition.label_photo_unavailable,
  );
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [savingNext, setSavingNext] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [dragActive, setDragActive] = useState(false);

  const sortedImages = [...product.images].sort(
    (a, b) => a.position - b.position,
  );
  const counts = sortedImages.reduce<Record<string, number>>((acc, img) => {
    acc[img.kind] = (acc[img.kind] ?? 0) + 1;
    return acc;
  }, {});

  const hasNoticeableOrMajor = product.condition.issues.some(
    (d) => d.present && (d.severity === "noticeable" || d.severity === "major"),
  );

  const pickFilesForKind = (kind: string) => {
    setSelectedKind(kind);
    fileInputRef.current?.click();
  };

  const uploadFiles = async (files: FileList | File[]) => {
    setError(null);
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    let currentImages = product.images;
    for (const file of fileArray) {
      if (!ALLOWED_TYPES.has(file.type)) {
        setError("Please upload JPEG, PNG, or WebP images only.");
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`"${file.name}" exceeds the 8 MB limit.`);
        continue;
      }

      const tempId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const previewUrl = URL.createObjectURL(file);
      setPendingUploads((prev) => [
        ...prev,
        { id: tempId, previewUrl, kind: selectedKind },
      ]);

      try {
        const uploaded = await uploadListingImage(
          product.id,
          file,
          selectedKind,
        );
        currentImages = [...currentImages, uploaded];
        onProductUpdated({ ...product, images: currentImages });
        if (selectedKind === "front" && (counts.back ?? 0) === 0) {
          setSelectedKind("back");
        } else if (
          selectedKind === "back" &&
          (counts.label ?? 0) === 0 &&
          !labelUnavailable
        ) {
          setSelectedKind("label");
        }
      } catch (err) {
        setError(err);
      } finally {
        URL.revokeObjectURL(previewUrl);
        setPendingUploads((prev) => prev.filter((item) => item.id !== tempId));
      }
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      void uploadFiles(event.target.files);
      event.target.value = "";
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    if (event.dataTransfer.files) {
      void uploadFiles(event.dataTransfer.files);
    }
  };

  const handleChangeKind = async (imageId: string, nextKind: string) => {
    setError(null);
    setBusyImageId(imageId);
    try {
      const updated = await patchListingImage(product.id, imageId, {
        kind: nextKind,
      });
      onProductUpdated(updated);
    } catch (err) {
      setError(err);
    } finally {
      setBusyImageId(null);
    }
  };

  const handleDelete = async (imageId: string) => {
    setError(null);
    setBusyImageId(imageId);
    try {
      const updated = await deleteListingImage(product.id, imageId);
      onProductUpdated(updated);
    } catch (err) {
      setError(err);
    } finally {
      setBusyImageId(null);
    }
  };

  const handleNext = async () => {
    setError(null);
    if (labelUnavailable !== product.condition.label_photo_unavailable) {
      setSavingNext(true);
      try {
        const updated = await patchListing(product.id, {
          label_photo_unavailable: labelUnavailable,
        });
        onProductUpdated(updated);
        onNext();
      } catch (err) {
        setError(err);
      } finally {
        setSavingNext(false);
      }
      return;
    }
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Add clear photos
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Shoot in natural daylight against a plain background. Honest photos
          build trust and reduce returns.
        </p>
      </div>

      <ApiErrorAlert error={error} />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {IMAGE_KIND_OPTIONS.map((opt) => {
          const count = counts[opt.value] ?? 0;
          const isRequired =
            opt.value === "front" ||
            opt.value === "back" ||
            (opt.value === "label" && !labelUnavailable) ||
            (opt.value === "defect" && hasNoticeableOrMajor);
          const isSelected = selectedKind === opt.value;

          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => pickFilesForKind(opt.value)}
              className={cn(
                "flex min-h-16 flex-col items-start justify-between rounded-[6px] border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                isSelected
                  ? "border-ink bg-surface"
                  : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="text-xs font-medium text-ink">
                  {opt.label}
                  {isRequired ? <span className="text-danger"> *</span> : null}
                </span>
                <ImagePlus className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              </div>
              <span
                className={cn(
                  "mt-1 text-[11px]",
                  count > 0 ? "font-medium text-sage-hover" : "text-ink-subtle",
                )}
              >
                {count > 0 ? `${count} added` : "Tap to add"}
              </span>
            </button>
          );
        })}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-[8px] border border-dashed px-6 py-8 text-center transition-colors duration-150",
          dragActive
            ? "border-sage bg-sage-soft/40"
            : "border-line-strong bg-surface",
        )}
      >
        <Upload className="h-6 w-6 text-ink-muted" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-ink">
          Drag &amp; drop photos here, or choose from your device
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          JPEG, PNG, or WebP · up to 8 MB each · uploading as{" "}
          <span className="font-medium text-ink">
            {IMAGE_KIND_OPTIONS.find((k) => k.value === selectedKind)?.label ??
              selectedKind}
          </span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <div className="w-40">
            <label htmlFor="upload-kind-select" className="sr-only">
              Photo type
            </label>
            <Select
              id="upload-kind-select"
              value={selectedKind}
              onChange={(e) => setSelectedKind(e.target.value)}
            >
              {IMAGE_KIND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-11 rounded-[4px] border border-ink bg-ink px-4 text-sm font-medium text-surface transition-colors duration-150 hover:bg-ink/90"
          >
            Choose files
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFileChange}
          className="sr-only"
        />
      </div>

      <div className="space-y-2 rounded-[8px] border border-line bg-surface p-4">
        <Checkbox
          id="label-unavailable"
          checked={labelUnavailable}
          onChange={(e) => setLabelUnavailable(e.target.checked)}
          label="There's no brand or size label on this item"
          description="Tick this if the tag was cut off or never attached."
        />
        <p className="border-t border-line pt-2.5 text-xs text-ink-muted">
          Flaw close-ups are only required when you declare a noticeable or
          major issue on the Condition step.
        </p>
      </div>

      <PhotoUploadGrid
        images={sortedImages}
        pendingUploads={pendingUploads}
        busyImageId={busyImageId}
        onChangeKind={(id, kind) => void handleChangeKind(id, kind)}
        onDelete={(id) => void handleDelete(id)}
      />

      <WizardBottomBar
        step={1}
        onBack={onBack}
        onNextClick={() => void handleNext()}
        loading={savingNext}
        disabled={pendingUploads.length > 0}
        nextLabel={isActiveListing ? "Save & continue" : "Next: About"}
      />
    </div>
  );
}
