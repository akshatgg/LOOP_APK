"use client";

import { useState } from "react";
import { patchListing } from "@/lib/api/listings";
import { cn } from "@/lib/cn";
import { getColourSwatchHex } from "@/lib/colours";
import type { Meta, ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { FieldError } from "@/components/ui/FieldError";
import { Label } from "@/components/ui/Label";
import { WizardBottomBar } from "../WizardBottomBar";

const FALLBACK_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "One size"];

export interface StepSizeColourProps {
  product: ProductDetailOut;
  meta: Meta;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepSizeColour({
  product,
  meta,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepSizeColourProps) {
  const categorySlug = product.category?.slug ?? "";
  const sizeOptions = meta.size_options[categorySlug] ?? FALLBACK_SIZES;

  const [sizeLabel, setSizeLabel] = useState(product.size_label ?? "");
  const [colour, setColour] = useState(product.colour ?? "");
  const [style, setStyle] = useState(product.style ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  const handleNext = async () => {
    setValidationError(null);
    setSubmitError(null);

    if (!sizeLabel) {
      setValidationError("Choose a size.");
      return;
    }
    if (!colour) {
      setValidationError("Choose a colour.");
      return;
    }

    setSaving(true);
    try {
      const updated = await patchListing(product.id, {
        size_label: sizeLabel,
        colour,
        style: style || null,
      });
      onProductUpdated(updated);
      onNext();
    } catch (err) {
      setSubmitError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Size, colour &amp; style
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Use the size on the garment label; buyers can check exact cm
          measurements later.
        </p>
      </div>

      <ApiErrorAlert error={submitError} />
      {validationError ? <FieldError message={validationError} /> : null}

      {/* Size */}
      <div>
        <Label required>Size</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizeOptions.map((sz) => {
            const active = sizeLabel === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => setSizeLabel(sz)}
                className={cn(
                  "min-h-11 min-w-12 rounded-[4px] border px-3.5 text-sm font-medium transition-colors duration-150",
                  active
                    ? "border-ink bg-ink text-surface"
                    : "border-line-strong bg-surface text-ink hover:border-ink",
                )}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colour */}
      <div>
        <Label required>Primary colour</Label>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {meta.colours.map((col) => {
            const active = colour === col.value;
            return (
              <button
                key={col.value}
                type="button"
                onClick={() => setColour(col.value)}
                className={cn(
                  "flex min-h-11 items-center gap-2.5 rounded-[4px] border px-3 text-left text-sm transition-colors duration-150",
                  active
                    ? "border-ink bg-surface font-medium text-ink ring-1 ring-ink"
                    : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full border border-line-strong"
                  style={{ backgroundColor: getColourSwatchHex(col.value) }}
                />
                <span className="truncate">{col.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Style */}
      <div>
        <Label>Style (optional)</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {meta.styles.map((st) => {
            const active = style === st.value;
            return (
              <button
                key={st.value}
                type="button"
                onClick={() => setStyle(active ? "" : st.value)}
                className={cn(
                  "min-h-10 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                  active
                    ? "border-sage bg-sage-soft/60 text-ink"
                    : "border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink",
                )}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      <WizardBottomBar
        step={4}
        onBack={onBack}
        onNextClick={() => void handleNext()}
        loading={saving}
        nextLabel={isActiveListing ? "Save & continue" : "Next: Condition"}
      />
    </div>
  );
}
