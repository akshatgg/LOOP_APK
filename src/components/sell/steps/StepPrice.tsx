"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { patchListing } from "@/lib/api/listings";
import { calculateProtectionFeePaise, formatINR } from "@/lib/format";
import type { Meta, ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { WizardBottomBar } from "../WizardBottomBar";

export interface StepPriceProps {
  product: ProductDetailOut;
  meta: Meta;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepPrice({
  product,
  meta,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepPriceProps) {
  const [submitError, setSubmitError] = useState<unknown>(null);

  const minRupees = Math.round((meta.fees.min_price_paise ?? 9900) / 100);
  const maxRupees = Math.round((meta.fees.max_price_paise ?? 20000000) / 100);

  const priceSchema = z
    .object({
      priceRupees: z
        .number({ error: "Enter a price in ₹." })
        .int("Enter a whole rupee amount.")
        .min(minRupees, `Minimum price is ₹${minRupees}.`)
        .max(maxRupees, `Maximum price is ₹${maxRupees.toLocaleString("en-IN")}.`),
      originalRupees: z
        .union([
          z.nan(),
          z
            .number()
            .int("Enter a whole rupee amount.")
            .min(minRupees, `Original price must be at least ₹${minRupees}.`)
            .max(maxRupees * 5, "Original price looks too high."),
        ])
        .optional(),
    })
    .refine(
      (data) =>
        data.originalRupees === undefined ||
        Number.isNaN(data.originalRupees) ||
        data.originalRupees >= data.priceRupees,
      {
        message: "Original retail price cannot be lower than your selling price.",
        path: ["originalRupees"],
      },
    );

  type PriceValues = z.infer<typeof priceSchema>;

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PriceValues>({
    resolver: zodResolver(priceSchema),
    defaultValues: {
      priceRupees:
        product.price_paise !== null
          ? Math.round(product.price_paise / 100)
          : undefined,
      originalRupees:
        product.original_price_paise !== null
          ? Math.round(product.original_price_paise / 100)
          : undefined,
    },
  });

  const watchedPrice = useWatch({ control, name: "priceRupees" });
  const validPrice =
    typeof watchedPrice === "number" &&
    !Number.isNaN(watchedPrice) &&
    watchedPrice >= minRupees;

  const pricePaise = validPrice ? watchedPrice * 100 : 0;
  const protectionPaise = validPrice
    ? calculateProtectionFeePaise(
        pricePaise,
        meta.fees.protection_fixed_paise,
        meta.fees.protection_percent,
      )
    : 0;
  const buyerTotalPaise = pricePaise + protectionPaise;

  const onSubmit = async (values: PriceValues) => {
    setSubmitError(null);
    const hasOriginal =
      typeof values.originalRupees === "number" &&
      !Number.isNaN(values.originalRupees);

    try {
      const updated = await patchListing(product.id, {
        price_paise: values.priceRupees * 100,
        original_price_paise: hasOriginal
          ? (values.originalRupees as number) * 100
          : null,
      });
      onProductUpdated(updated);
      onNext();
    } catch (err) {
      setSubmitError(err);
    }
  };

  return (
    <form
      id="step-price-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6"
    >
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Set your price
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          You keep 100% of your listing price. LOOP adds a small buyer
          protection fee at checkout.
        </p>
      </div>

      <ApiErrorAlert error={submitError} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="listing-price" required>
            Your price (₹)
          </Label>
          <div className="relative mt-1.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted"
            >
              ₹
            </span>
            <Input
              id="listing-price"
              type="number"
              inputMode="numeric"
              min={minRupees}
              max={maxRupees}
              step={1}
              placeholder="999"
              hasError={Boolean(errors.priceRupees)}
              className="pl-8 tabular-nums"
              {...register("priceRupees", { valueAsNumber: true })}
            />
          </div>
          <FieldError message={errors.priceRupees?.message} />
        </div>

        <div>
          <Label htmlFor="listing-original-price">
            Original retail price (₹, optional)
          </Label>
          <div className="relative mt-1.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted"
            >
              ₹
            </span>
            <Input
              id="listing-original-price"
              type="number"
              inputMode="numeric"
              min={minRupees}
              step={1}
              placeholder="2499"
              hasError={Boolean(errors.originalRupees)}
              className="pl-8 tabular-nums"
              {...register("originalRupees", { valueAsNumber: true })}
            />
          </div>
          <FieldError message={errors.originalRupees?.message} />
        </div>
      </div>

      <div className="space-y-3 rounded-[8px] border border-line bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
          Price breakdown
        </p>

        {validPrice ? (
          <>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Your listing price</dt>
                <dd className="tabular-nums text-ink">
                  {formatINR(pricePaise)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">
                  Buyer protection fee ({formatINR(meta.fees.protection_fixed_paise)} +{" "}
                  {meta.fees.protection_percent}%)
                </dt>
                <dd className="tabular-nums text-ink">
                  {formatINR(protectionPaise)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-medium">
                <dt className="text-ink">Buyer pays (before shipping)</dt>
                <dd className="tabular-nums text-ink">
                  {formatINR(buyerTotalPaise)}
                </dd>
              </div>
            </dl>
            <p className="rounded-[4px] bg-sage-soft/45 px-3 py-2 text-xs font-medium text-ink">
              You receive {formatINR(pricePaise)}. LOOP doesn&apos;t charge
              sellers a commission in this preview.
            </p>
          </>
        ) : (
          <p className="text-sm text-ink-muted">
            Enter a price of at least ₹{minRupees} to see what buyers pay.
          </p>
        )}
      </div>

      <div className="rounded-[4px] border border-line bg-surface-muted/40 p-3.5 text-xs leading-relaxed text-ink-muted">
        <p className="font-medium text-ink">Pricing tips</p>
        <ul className="mt-1 list-disc space-y-1 pl-4">
          <li>
            Pre-loved high-street pieces usually sell quickest at 40–65% below
            original retail.
          </li>
          <li>
            New-with-tags or sought-after indie labels often hold 60–75% of
            their retail value.
          </li>
          <li>
            Leave a small margin if you&apos;re open to buyer offers (buyers can
            offer from {meta.fees.offer_min_percent ?? 50}% up).
          </li>
        </ul>
      </div>

      <WizardBottomBar
        step={8}
        onBack={onBack}
        formId="step-price-form"
        loading={isSubmitting}
        nextLabel={isActiveListing ? "Save & continue" : "Next: Pickup"}
      />
    </form>
  );
}
