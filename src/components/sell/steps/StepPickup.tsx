"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { patchListing } from "@/lib/api/listings";
import { calculateShippingFeePaise, formatINR } from "@/lib/format";
import type { Meta, ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { WizardBottomBar } from "../WizardBottomBar";

const pickupSchema = z.object({
  pickup_pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian pincode."),
  state: z.string().min(1, "Choose your state."),
  city: z
    .string()
    .trim()
    .min(2, "Enter your city.")
    .max(80, "City can be up to 80 characters."),
  package_weight_grams: z
    .number({ error: "Enter parcel weight in grams." })
    .int("Enter a whole number of grams.")
    .min(50, "Weight must be at least 50 g.")
    .max(10000, "Weight cannot exceed 10,000 g."),
});

type PickupValues = z.infer<typeof pickupSchema>;

export interface StepPickupProps {
  product: ProductDetailOut;
  meta: Meta;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepPickup({
  product,
  meta,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepPickupProps) {
  const [submitError, setSubmitError] = useState<unknown>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PickupValues>({
    resolver: zodResolver(pickupSchema),
    defaultValues: {
      pickup_pincode: product.owner?.pickup_pincode ?? "",
      state: product.owner?.state ?? "",
      city: product.city ?? "",
      package_weight_grams: product.owner?.package_weight_grams ?? 500,
    },
  });

  const selectedState = useWatch({ control, name: "state" });
  const watchedWeight = useWatch({ control, name: "package_weight_grams" });
  const citySuggestions = selectedState
    ? (meta.cities_by_state[selectedState] ?? [])
    : [];

  const shippingFeePaise =
    typeof watchedWeight === "number" && !Number.isNaN(watchedWeight)
      ? calculateShippingFeePaise(watchedWeight, meta.fees.shipping_bands)
      : calculateShippingFeePaise(500, meta.fees.shipping_bands);

  const onSubmit = async (values: PickupValues) => {
    setSubmitError(null);
    try {
      const updated = await patchListing(product.id, {
        pickup_pincode: values.pickup_pincode.trim(),
        state: values.state,
        city: values.city.trim(),
        package_weight_grams: values.package_weight_grams,
      });
      onProductUpdated(updated);
      onNext();
    } catch (err) {
      setSubmitError(err);
    }
  };

  return (
    <form
      id="step-pickup-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6"
    >
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Pickup &amp; parcel details
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Buyers see only your city on the listing. Your exact address is
          shared only with the courier when you mark the order ready.
        </p>
      </div>

      <ApiErrorAlert error={submitError} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="pickup-pincode" required>
            Pickup pincode
          </Label>
          <Input
            id="pickup-pincode"
            inputMode="numeric"
            maxLength={6}
            placeholder="411001"
            hasError={Boolean(errors.pickup_pincode)}
            className="mt-1.5 tabular-nums"
            {...register("pickup_pincode")}
          />
          <FieldError message={errors.pickup_pincode?.message} />
        </div>

        <div>
          <Label htmlFor="pickup-state" required>
            State
          </Label>
          <Select
            id="pickup-state"
            hasError={Boolean(errors.state)}
            className="mt-1.5"
            {...register("state")}
          >
            <option value="">Select state</option>
            {meta.states.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
          <FieldError message={errors.state?.message} />
        </div>

        <div>
          <Label htmlFor="pickup-city" required>
            City
          </Label>
          <Input
            id="pickup-city"
            list="pickup-city-options"
            placeholder="e.g. Pune"
            hasError={Boolean(errors.city)}
            className="mt-1.5"
            {...register("city")}
          />
          <datalist id="pickup-city-options">
            {citySuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <FieldError message={errors.city?.message} />
        </div>

        <div>
          <Label htmlFor="package-weight" required>
            Estimated parcel weight (grams)
          </Label>
          <Input
            id="package-weight"
            type="number"
            inputMode="numeric"
            min={50}
            max={10000}
            step={50}
            hasError={Boolean(errors.package_weight_grams)}
            className="mt-1.5 tabular-nums"
            {...register("package_weight_grams", { valueAsNumber: true })}
          />
          <FieldError message={errors.package_weight_grams?.message} />
          <p className="mt-1 text-xs text-ink-muted">
            Buyer flat shipping rate: {formatINR(shippingFeePaise)}
          </p>
        </div>
      </div>

      <WizardBottomBar
        step={9}
        onBack={onBack}
        formId="step-pickup-form"
        loading={isSubmitting}
        nextLabel={isActiveListing ? "Save & continue" : "Next: Preview"}
      />
    </form>
  );
}
