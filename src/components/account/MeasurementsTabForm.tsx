"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { putMyMeasurements } from "@/lib/api/users";
import type { UserMeasurementsMap } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { useToast } from "@/components/ui/Toast";

export const MEASUREMENT_TEMPLATE_TABS = [
  { id: "top", label: "Tops" },
  { id: "bottom", label: "Bottoms" },
  { id: "dress", label: "Dresses" },
  { id: "jacket", label: "Jackets" },
] as const;

export type MeasurementTemplateKey =
  (typeof MEASUREMENT_TEMPLATE_TABS)[number]["id"];

function getFieldHelp(template: MeasurementTemplateKey, key: string): string {
  switch (key) {
    case "chest":
      return "Armpit to armpit × 2";
    case "bust":
      return "Armpit to armpit × 2 for dresses";
    case "shoulder":
      return "Seam to seam";
    case "length":
      return template === "bottom"
        ? "Top of waistband to hem along the outer seam"
        : "Highest point of the shoulder to hem";
    case "sleeve":
      return "Shoulder seam to cuff";
    case "waist":
      return "Straight across the waistband × 2";
    case "hip":
      return "Widest point × 2";
    case "inseam":
      return "Crotch seam to hem";
    case "rise":
      return "Crotch seam to top of waistband";
    default:
      return "Measured flat in cm";
  }
}

export function MeasurementsTabForm({
  template,
  fields,
  savedValues,
  onSaved,
}: {
  template: MeasurementTemplateKey;
  fields: { key: string; label: string }[];
  savedValues: Record<string, number>;
  onSaved: (updated: UserMeasurementsMap) => void;
}) {
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const field of fields) {
      const val = savedValues[field.key];
      init[field.key] = val !== undefined ? String(val) : "";
    }
    return init;
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);

  const mutation = useMutation({
    mutationFn: (payload: Record<string, number | null>) =>
      putMyMeasurements({ [template]: payload }),
    onMutate: () => setSubmitError(null),
    onSuccess: (res) => {
      onSaved(res.measurements);
      const tabLabel =
        MEASUREMENT_TEMPLATE_TABS.find((t) => t.id === template)?.label ??
        template;
      toast({ title: `${tabLabel} measurements saved`, tone: "success" });
    },
    onError: (err) => setSubmitError(err),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const payload: Record<string, number | null> = {};
    for (const field of fields) {
      const raw = (values[field.key] ?? "").trim();
      if (!raw) {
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

    mutation.mutate(payload);
  };

  const handleClearTab = () => {
    const emptyStrings: Record<string, string> = {};
    const nulls: Record<string, null> = {};
    for (const field of fields) {
      emptyStrings[field.key] = "";
      nulls[field.key] = null;
    }
    setValues(emptyStrings);
    setValidationError(null);
    mutation.mutate(nulls);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <ApiErrorAlert error={submitError} />
      {validationError ? <FieldError message={validationError} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.key}>
            <Label htmlFor={`fit-${template}-${field.key}`}>
              {field.label} (cm)
            </Label>
            <Input
              id={`fit-${template}-${field.key}`}
              type="number"
              inputMode="decimal"
              step="0.5"
              min={1}
              max={250}
              placeholder="Leave blank to clear"
              value={values[field.key] ?? ""}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [field.key]: e.target.value,
                }))
              }
              className="mt-1.5 tabular-nums"
            />
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {getFieldHelp(template, field.key)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={mutation.isPending}
          onClick={handleClearTab}
        >
          Clear this tab
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={mutation.isPending}
          disabled={mutation.isPending}
        >
          Save measurements
        </Button>
      </div>
    </form>
  );
}
