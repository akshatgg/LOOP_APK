"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { startConversation, makeOffer } from "@/lib/api/conversations";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";

export interface OfferModalProps {
  open: boolean;
  onClose: () => void;
  productId: string;
  productTitle: string;
  pricePaise: number;
  offerMinPercent: number;
  minPricePaise: number;
}

function OfferModalForm({
  onClose,
  productId,
  pricePaise,
  offerMinPercent,
  minPricePaise,
  onSubmittingChange,
}: {
  onClose: () => void;
  productId: string;
  pricePaise: number;
  offerMinPercent: number;
  minPricePaise: number;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<unknown>(null);

  const floorPaise = Math.max(
    Math.floor((pricePaise * offerMinPercent) / 100),
    minPricePaise,
  );
  const minRupees = Math.ceil(floorPaise / 100);
  const priceRupees = Math.floor(pricePaise / 100);
  const maxRupees = Math.max(minRupees, priceRupees - 1);

  const offerSchema = z.object({
    amountRupees: z
      .number({ error: "Enter a whole rupee amount." })
      .int("Enter a whole rupee amount.")
      .min(minRupees, `Minimum offer is ${formatINR(minRupees * 100)}.`)
      .max(maxRupees, `Offer must be below ${formatINR(pricePaise)}.`),
  });

  type OfferValues = z.infer<typeof offerSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OfferValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      amountRupees: Math.max(minRupees, Math.round(priceRupees * 0.85)),
    },
  });

  const onSubmit = async (values: OfferValues) => {
    setSubmitError(null);
    onSubmittingChange(true);
    try {
      const conv = await startConversation({
        product_id: productId,
        kind: "text",
      });
      await makeOffer(conv.id, values.amountRupees * 100);
      onClose();
      router.push(`/inbox/${conv.id}`);
    } catch (err) {
      setSubmitError(err);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      id="offer-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4"
    >
      <ApiErrorAlert error={submitError} />

      <div className="flex items-center justify-between rounded-[4px] border border-line bg-background/60 px-3.5 py-2.5 text-sm">
        <span className="text-ink-muted">Listed price</span>
        <span className="font-medium tabular-nums text-ink">
          {formatINR(pricePaise)}
        </span>
      </div>

      <div>
        <Label htmlFor="offer-amount" required>
          Your offer (₹)
        </Label>
        <div className="relative mt-1.5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted"
          >
            ₹
          </span>
          <Input
            id="offer-amount"
            type="number"
            inputMode="numeric"
            min={minRupees}
            max={maxRupees}
            step={1}
            hasError={Boolean(errors.amountRupees)}
            className="pl-8 tabular-nums"
            {...register("amountRupees", { valueAsNumber: true })}
          />
        </div>
        <FieldError message={errors.amountRupees?.message} />
        <p className="mt-1.5 text-xs text-ink-muted">
          Offers start at {offerMinPercent}% of the listed price (
          {formatINR(minRupees * 100)}). If accepted, you have 24 hours to check
          out at that price.
        </p>
      </div>
    </form>
  );
}

export function OfferModal({
  open,
  onClose,
  productId,
  productTitle,
  pricePaise,
  offerMinPercent,
  minPricePaise,
}: OfferModalProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Make an offer"
      description={productTitle}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="offer-form"
            variant="primary"
            loading={submitting}
          >
            Send offer
          </Button>
        </div>
      }
    >
      {open ? (
        <OfferModalForm
          onClose={onClose}
          productId={productId}
          pricePaise={pricePaise}
          offerMinPercent={offerMinPercent}
          minPricePaise={minPricePaise}
          onSubmittingChange={setSubmitting}
        />
      ) : null}
    </Modal>
  );
}
