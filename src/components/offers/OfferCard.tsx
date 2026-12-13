"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { acceptOffer, rejectOffer, withdrawOffer } from "@/lib/api/offers";
import { formatDateTime, formatINR } from "@/lib/format";
import type { OfferOut, OfferStatus } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { CounterOfferModal } from "./CounterOfferModal";

const STATUS_LABELS: Record<OfferStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Declined",
  countered: "Countered",
  withdrawn: "Withdrawn",
  expired: "Expired",
  used: "Purchased",
};

const STATUS_VARIANTS: Record<OfferStatus, BadgeVariant> = {
  pending: "warning",
  accepted: "sage",
  rejected: "danger",
  countered: "neutral",
  withdrawn: "outline",
  expired: "outline",
  used: "sage",
};

export interface OfferCardProps {
  offer: OfferOut;
  listedPricePaise?: number | null;
  onMutated?: () => void;
}

export function OfferCard({
  offer,
  listedPricePaise = null,
  onMutated,
}: OfferCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [counterOpen, setCounterOpen] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["conversation", offer.conversation_id],
    });
    await queryClient.invalidateQueries({ queryKey: ["conversations"] });
    await queryClient.invalidateQueries({ queryKey: ["offers"] });
    await queryClient.invalidateQueries({ queryKey: ["seller-summary"] });
    onMutated?.();
  };

  const acceptMutation = useMutation({
    mutationFn: () => acceptOffer(offer.id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await invalidateAll();
      toast({ title: "Offer accepted", tone: "success" });
    },
    onError: (err) => setActionError(err),
  });

  const rejectMutation = useMutation({
    mutationFn: () => rejectOffer(offer.id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await invalidateAll();
      toast({ title: "Offer declined", tone: "neutral" });
    },
    onError: (err) => setActionError(err),
  });

  const withdrawMutation = useMutation({
    mutationFn: () => withdrawOffer(offer.id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await invalidateAll();
      toast({ title: "Offer withdrawn", tone: "neutral" });
    },
    onError: (err) => setActionError(err),
  });

  const busy =
    acceptMutation.isPending ||
    rejectMutation.isPending ||
    withdrawMutation.isPending;

  const can = new Set(offer.can);
  const proposerLabel = offer.proposed_by_me
    ? offer.parent_offer_id
      ? "Your counter-offer"
      : "Your offer"
    : offer.proposed_by_role === "seller"
      ? "Seller's counter-offer"
      : "Buyer's offer";

  return (
    <div className="rounded-[8px] border border-line-strong bg-surface p-4 text-left">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-ink-muted">{proposerLabel}</p>
          <p className="mt-0.5 font-serif text-2xl font-normal tabular-nums text-ink">
            {formatINR(offer.amount_paise)}
          </p>
        </div>
        <Badge variant={STATUS_VARIANTS[offer.status]}>
          {STATUS_LABELS[offer.status]}
        </Badge>
      </div>

      {offer.status === "accepted" && offer.accepted_until ? (
        <p className="mt-2 text-xs text-sage-hover">
          Valid until {formatDateTime(offer.accepted_until)}
        </p>
      ) : offer.status === "pending" ? (
        <p className="mt-2 text-xs text-ink-subtle">
          Expires {formatDateTime(offer.expires_at)}
        </p>
      ) : null}

      <ApiErrorAlert error={actionError} className="mt-3" />

      {offer.can.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {can.has("checkout") ? (
            <Link
              href={`/checkout?items=${encodeURIComponent(offer.product_id)}&offer=${encodeURIComponent(offer.id)}`}
              className={buttonClasses({
                variant: "accent",
                size: "sm",
                className: "flex-1 sm:flex-none",
              })}
            >
              Buy at {formatINR(offer.amount_paise)}
            </Link>
          ) : null}

          {can.has("accept") ? (
            <Button
              variant="primary"
              size="sm"
              loading={acceptMutation.isPending}
              disabled={busy}
              onClick={() => acceptMutation.mutate()}
            >
              Accept
            </Button>
          ) : null}

          {can.has("counter") ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => {
                setActionError(null);
                setCounterOpen(true);
              }}
            >
              Counter
            </Button>
          ) : null}

          {can.has("reject") ? (
            <Button
              variant="ghost"
              size="sm"
              loading={rejectMutation.isPending}
              disabled={busy}
              onClick={() => rejectMutation.mutate()}
              className="text-danger hover:bg-danger/10"
            >
              Decline
            </Button>
          ) : null}

          {can.has("withdraw") ? (
            <Button
              variant="ghost"
              size="sm"
              loading={withdrawMutation.isPending}
              disabled={busy}
              onClick={() => withdrawMutation.mutate()}
            >
              Withdraw
            </Button>
          ) : null}
        </div>
      ) : null}

      <CounterOfferModal
        open={counterOpen}
        onClose={() => setCounterOpen(false)}
        offerId={offer.id}
        currentAmountPaise={offer.amount_paise}
        listedPricePaise={listedPricePaise}
        onSuccess={() => {
          setCounterOpen(false);
          void invalidateAll();
          toast({ title: "Counter-offer sent", tone: "success" });
        }}
      />
    </div>
  );
}
