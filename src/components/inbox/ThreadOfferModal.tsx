"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { makeOffer } from "@/lib/api/conversations";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";

export interface ThreadOfferModalProps {
  open: boolean;
  onClose: () => void;
  conversationId: string;
  productTitle: string;
  pricePaise: number;
  offerMinPercent: number;
  minPricePaise: number;
  onSuccess: () => void;
}

function ThreadOfferForm({
  conversationId,
  pricePaise,
  offerMinPercent,
  minPricePaise,
  onSuccess,
  onSubmittingChange,
}: {
  conversationId: string;
  pricePaise: number;
  offerMinPercent: number;
  minPricePaise: number;
  onSuccess: () => void;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const [submitError, setSubmitError] = useState<unknown>(null);

  const floorPaise = Math.max(
    Math.floor((pricePaise * offerMinPercent) / 100),
    minPricePaise,
  );
  const minRupees = Math.ceil(floorPaise / 100);
  const priceRupees = Math.floor(pricePaise / 100);
  const maxRupees = Math.max(minRupees, priceRupees - 1);

  const schema = z.object({
    amountRupees: z
      .number({ error: "Enter a whole rupee amount." })
      .int("Enter a whole rupee amount.")
      .min(minRupees, `Minimum offer is ${formatINR(minRupees * 100)}.`)
      .max(maxRupees, `Offer must be below ${formatINR(pricePaise)}.`),
  });

  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      amountRupees: Math.max(minRupees, Math.round(priceRupees * 0.85)),
    },
  });

  const onSubmit = async (values: Values) => {
    setSubmitError(null);
    onSubmittingChange(true);
    try {
      await makeOffer(conversationId, values.amountRupees * 100);
      onSuccess();
    } catch (err) {
      setSubmitError(err);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      id="thread-offer-form"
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
        <Label htmlFor="thread-offer-amount" required>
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
            id="thread-offer-amount"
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
          {formatINR(minRupees * 100)}).
        </p>
      </div>
    </form>
  );
}

export function ThreadOfferModal({
  open,
  onClose,
  conversationId,
  productTitle,
  pricePaise,
  offerMinPercent,
  minPricePaise,
  onSuccess,
}: ThreadOfferModalProps) {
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
            form="thread-offer-form"
            variant="primary"
            loading={submitting}
          >
            Send offer
          </Button>
        </div>
      }
    >
      {open ? (
        <ThreadOfferForm
          conversationId={conversationId}
          pricePaise={pricePaise}
          offerMinPercent={offerMinPercent}
          minPricePaise={minPricePaise}
          onSuccess={onSuccess}
          onSubmittingChange={setSubmitting}
        />
      ) : null}
    </Modal>
  );
}
