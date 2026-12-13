"use client";

import { useState } from "react";
import { Ruler } from "lucide-react";
import { putMeasurements } from "@/lib/api/listings";
import { MEASUREMENT_HOW_TO } from "@/lib/sell-wizard";
import type { Meta, ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { WizardBottomBar } from "../WizardBottomBar";

const REQUIRED_TEMPLATES = new Set(["top", "bottom", "dress", "jacket"]);

export interface StepMeasurementsProps {
  product: ProductDetailOut;
  meta: Meta;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepMeasurements({
  product,
  meta,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepMeasurementsProps) {
  const template = product.measurement_template || "none";
  const fields = meta.measurement_templates[template] ?? [];
  const isRequired = REQUIRED_TEMPLATES.has(template);

  const [values, setValues] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const m of product.measurements) {
      map[m.key] = String(m.value_cm);
    }
    return map;
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  const handleNext = async () => {
    setValidationError(null);
    setSubmitError(null);

    if (fields.length === 0) {
      onNext();
      return;
    }

    const payload: Record<string, number | null> = {};
    for (const field of fields) {
      const raw = (values[field.key] ?? "").trim();
      if (!raw) {
        if (isRequired) {
          setValidationError(`Enter ${field.label.toLowerCase()} in cm.`);
          return;
        }
        payload[field.key] = null;
        continue;
      }

      const num = Number(raw);
      if (Number.isNaN(num) || num < 1 || num > 250) {
        setValidationError(
          `${field.label} must be between 1 and 250 cm.`,
        );
        return;
      }
      payload[field.key] = Math.round(num * 10) / 10;
    }

    setSaving(true);
    try {
      const updated = await putMeasurements(product.id, payload);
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
          Garment measurements
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Lay the item flat on a table or bed and measure in centimetres. Buyers
          use these for Fit Confidence.
        </p>
      </div>

      <ApiErrorAlert error={submitError} />
      {validationError ? <FieldError message={validationError} /> : null}

      {fields.length === 0 ? (
        <div className="flex items-start gap-3 rounded-[8px] border border-line bg-surface p-5">
          <Ruler className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-ink">
              No measurements required for this category
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              You can skip this step and continue straight to hygiene and pricing.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-[8px] border border-line bg-surface p-5">
          {!isRequired ? (
            <p className="text-xs text-ink-muted">
              Optional for this category, though adding measurements helps
              buyers decide faster.
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => {
              const guide = MEASUREMENT_HOW_TO[field.key];
              return (
                <div key={field.key}>
                  <Label htmlFor={`measure-${field.key}`} required={isRequired}>
                    {field.label} (cm)
                  </Label>
                  <Input
                    id={`measure-${field.key}`}
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min={1}
                    max={250}
                    placeholder="e.g. 52"
                    value={values[field.key] ?? ""}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="mt-1.5 tabular-nums"
                  />
                  {guide ? (
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {guide}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <WizardBottomBar
        step={6}
        onBack={onBack}
        onNextClick={() => void handleNext()}
        loading={saving}
        nextLabel={
          fields.length === 0
            ? "Skip & continue"
            : isActiveListing
              ? "Save & continue"
              : "Next: Hygiene"
        }
      />
    </div>
  );
}
