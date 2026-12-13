"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";

export function CancelOrderModal({
  open,
  mode,
  orderNumber,
  pending,
  error,
  onClose,
  onConfirm,
}: {
  open: boolean;
  mode: "buyer" | "seller";
  orderNumber: string;
  pending: boolean;
  error: unknown;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "seller" ? "Cancel order as seller" : "Cancel order"}
      description={`Order ${orderNumber}`}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Keep order
          </Button>
          <Button
            variant="danger"
            loading={pending}
            onClick={() => onConfirm(reason.trim())}
          >
            Confirm cancellation
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <ApiErrorAlert error={error} />
        <p className="text-sm leading-relaxed text-ink-muted">
          {mode === "seller"
            ? "If you cancel this order, the buyer will be refunded in full and the item will return to your active listings."
            : "If you have already paid, a full refund will be issued back to your payment method."}
        </p>

        <div>
          <Label htmlFor="cancel-reason">Reason (optional)</Label>
          <Textarea
            id="cancel-reason"
            rows={3}
            maxLength={300}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              mode === "seller"
                ? "Let the buyer know why you need to cancel..."
                : "Share a brief reason (optional)..."
            }
            className="mt-1.5"
          />
        </div>
      </div>
    </Modal>
  );
}

export function ReviewOrderModal({
  open,
  sellerName,
  pending,
  error,
  onClose,
  onSubmit,
}: {
  open: boolean;
  sellerName: string;
  pending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (payload: { rating: number; body: string }) => void;
}) {
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Review ${sellerName}`}
      description="Share how accurate the condition card and sizing were."
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={pending}
            onClick={() => onSubmit({ rating, body: body.trim() })}
          >
            Submit review
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <ApiErrorAlert error={error} />

        <div>
          <Label>Rating</Label>
          <div className="mt-2 flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= rating;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-[4px] border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                    active
                      ? "border-sage bg-sage-soft/50 text-ink"
                      : "border-line bg-surface text-ink-subtle hover:border-line-strong",
                  )}
                >
                  <Star
                    className="h-5 w-5"
                    fill={active ? "currentColor" : "none"}
                    strokeWidth={1.75}
                  />
                </button>
              );
            })}
            <span className="ml-2 text-sm font-medium text-ink">
              {rating} / 5
            </span>
          </div>
        </div>

        <div>
          <Label htmlFor="review-body">Review (optional)</Label>
          <Textarea
            id="review-body"
            rows={4}
            maxLength={1000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="How was the packaging, fabric condition, and accuracy?"
            className="mt-1.5"
          />
        </div>
      </div>
    </Modal>
  );
}
