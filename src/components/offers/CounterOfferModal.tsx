"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { counterOffer } from "@/lib/api/offers";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";

export interface CounterOfferModalProps {
  open: boolean;
  onClose: () => void;
  offerId: string;
  currentAmountPaise: number;
  listedPricePaise: number | null;
  onSuccess: () => void;
}

function CounterOfferForm({
  offerId,
  currentAmountPaise,
  listedPricePaise,
  onSuccess,
  onSubmittingChange,
}: {
  offerId: string;
  currentAmountPaise: number;
  listedPricePaise: number | null;
  onSuccess: () => void;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const [submitError, setSubmitError] = useState<unknown>(null);

  const minFloorPaise = listedPricePaise
    ? Math.max(Math.floor(listedPricePaise * 0.5), 9900)
    : 9900;
  const minRupees = Math.ceil(minFloorPaise / 100);
  const maxRupees = listedPricePaise
    ? Math.max(minRupees, Math.floor(listedPricePaise / 100) - 1)
    : 200000;

  const schema = z.object({
    amountRupees: z
      .number({ error: "Enter a whole rupee amount." })
      .int("Enter a whole rupee amount.")
      .min(minRupees, `Minimum counter-offer is ${formatINR(minRupees * 100)}.`)
      .max(
        maxRupees,
        listedPricePaise
          ? `Counter-offer must be below ${formatINR(listedPricePaise)}.`
          : "Amount is too high.",
      ),
  });

  type Values = z.infer<typeof schema>;

  const suggested = Math.min(
    maxRupees,
    Math.max(minRupees, Math.round(currentAmountPaise / 100) + 100),
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { amountRupees: suggested },
  });

  const onSubmit = async (values: Values) => {
    setSubmitError(null);
    onSubmittingChange(true);
    try {
      await counterOffer(offerId, values.amountRupees * 100);
      onSuccess();
    } catch (err) {
      setSubmitError(err);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      id="counter-offer-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4"
    >
      <ApiErrorAlert error={submitError} />

      <div className="flex items-center justify-between rounded-[4px] border border-line bg-background/60 px-3.5 py-2.5 text-sm">
        <span className="text-ink-muted">Current offer</span>
        <span className="font-medium tabular-nums text-ink">
          {formatINR(currentAmountPaise)}
        </span>
      </div>

      <div>
        <Label htmlFor="counter-amount" required>
          Your counter-offer (₹)
        </Label>
        <div className="relative mt-1.5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted"
          >
            ₹
          </span>
          <Input
            id="counter-amount"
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
      </div>
    </form>
  );
}

export function CounterOfferModal({
  open,
  onClose,
  offerId,
  currentAmountPaise,
  listedPricePaise,
  onSuccess,
}: CounterOfferModalProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send counter-offer"
      description={
        listedPricePaise
          ? `Listed at ${formatINR(listedPricePaise)}`
          : undefined
      }
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="counter-offer-form"
            variant="primary"
            loading={submitting}
          >
            Send counter-offer
          </Button>
        </div>
      }
    >
      {open ? (
        <CounterOfferForm
          offerId={offerId}
          currentAmountPaise={currentAmountPaise}
          listedPricePaise={listedPricePaise}
          onSuccess={onSuccess}
          onSubmittingChange={setSubmitting}
        />
      ) : null}
    </Modal>
  );
}
