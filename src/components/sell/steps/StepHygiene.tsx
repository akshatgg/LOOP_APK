"use client";

import { useState } from "react";
import { patchListing } from "@/lib/api/listings";
import type { Meta, ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Checkbox } from "@/components/ui/Checkbox";
import { FieldError } from "@/components/ui/FieldError";
import { WizardBottomBar } from "../WizardBottomBar";

export interface StepHygieneProps {
  product: ProductDetailOut;
  meta: Meta;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepHygiene({
  product,
  meta,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepHygieneProps) {
  const categoryMeta = meta.categories.find(
    (c) => c.slug === product.category?.slug,
  );
  const isClothing = categoryMeta?.is_clothing ?? true;

  const [declared, setDeclared] = useState(product.condition.hygiene_declared);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  const handleNext = async () => {
    setValidationError(null);
    setSubmitError(null);

    if (isClothing && !declared) {
      setValidationError(
        "Please confirm the hygiene declaration before continuing.",
      );
      return;
    }

    setSaving(true);
    try {
      const updated = await patchListing(product.id, {
        hygiene_declared: declared,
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
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Hygiene declaration
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {isClothing
            ? "Required for all clothing items so buyers receive clean garments ready to try on."
            : "Optional for non-clothing items, though cleaning before dispatch is always appreciated."}
        </p>
      </div>

      <ApiErrorAlert error={submitError} />
      {validationError ? <FieldError message={validationError} /> : null}

      <div className="rounded-[8px] border border-line bg-surface p-5">
        <Checkbox
          id="hygiene-declared"
          checked={declared}
          onChange={(e) => setDeclared(e.target.checked)}
          label="I confirm this item has been washed or cleaned and is free from odours, stains I haven't disclosed, and pests."
          description="Shown on your listing's Condition Card."
        />
      </div>

      <WizardBottomBar
        step={7}
        onBack={onBack}
        onNextClick={() => void handleNext()}
        loading={saving}
        nextLabel={isActiveListing ? "Save & continue" : "Next: Price"}
      />
    </div>
  );
}
