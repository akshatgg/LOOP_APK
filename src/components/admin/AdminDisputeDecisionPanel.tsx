"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { transitionAdminDispute } from "@/lib/api/admin";
import { formatINR } from "@/lib/format";
import type {
  AdminDisputeTransitionIn,
  DisputeOut,
  DisputeResolution,
} from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";

const RESOLUTION_OPTIONS = [
  { value: "full_refund", label: "Full refund" },
  { value: "partial_refund", label: "Partial refund" },
  { value: "return_and_refund", label: "Return and refund" },
  { value: "no_refund", label: "No refund" },
];

export function AdminDisputeDecisionPanel({
  dispute,
}: {
  dispute: DisputeOut;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [reviewNote, setReviewNote] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [resolution, setResolution] =
    useState<DisputeResolution>("full_refund");
  const [partialRupees, setPartialRupees] = useState("");
  const [decisionNote, setDecisionNote] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<unknown>(null);

  const allowed = new Set(dispute.allowed_transitions);

  const mutation = useMutation({
    mutationFn: (payload: AdminDisputeTransitionIn) =>
      transitionAdminDispute(dispute.id, payload),
    onMutate: () => setApiError(null),
    onSuccess: async (updated) => {
      queryClient.setQueryData(["admin", "dispute", dispute.id], updated);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      setReviewNote("");
      setEvidenceNote("");
      setDecisionNote("");
      setPartialRupees("");
      toast({ title: `Dispute moved to ${updated.status_label}`, tone: "success" });
    },
    onError: (err) => setApiError(err),
  });

  if (allowed.size === 0) {
    return null;
  }

  const handleNeedsEvidence = () => {
    const trimmed = evidenceNote.trim();
    if (trimmed.length < 3) {
      setValidationError(
        "Enter a note explaining what evidence is needed (shown to both parties).",
      );
      return;
    }
    setValidationError(null);
    mutation.mutate({ to_status: "needs_evidence", note: trimmed });
  };

  const handleResolve = () => {
    const trimmed = decisionNote.trim();
    if (trimmed.length < 3) {
      setValidationError("Enter a decision note explaining the resolution.");
      return;
    }

    let refundPaise: number | undefined;
    if (resolution === "partial_refund") {
      const amount = Number(partialRupees);
      const paise = Math.round(amount * 100);
      if (
        Number.isNaN(amount) ||
        paise <= 0 ||
        paise >= dispute.order.total_paise
      ) {
        setValidationError(
          `Partial refund must be greater than ₹0 and less than ${formatINR(dispute.order.total_paise)}.`,
        );
        return;
      }
      refundPaise = paise;
    }

    setValidationError(null);
    mutation.mutate({
      to_status: "resolved",
      resolution,
      refund_paise: refundPaise,
      note: trimmed,
    });
  };

  return (
    <section
      aria-label="Decision panel"
      className="space-y-5 rounded-[8px] border border-line-strong bg-surface p-5"
    >
      <div>
        <h2 className="font-serif text-xl font-normal text-ink">
          Admin decision
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Refunds are simulated in this preview.
        </p>
      </div>

      <ApiErrorAlert error={apiError} />
      {validationError ? <FieldError message={validationError} /> : null}

      {allowed.has("under_review") ? (
        <div className="space-y-2.5 border-t border-line pt-4">
          <Label htmlFor="admin-review-note">
            Move to under review (optional note)
          </Label>
          <Textarea
            id="admin-review-note"
            rows={2}
            maxLength={500}
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder="Internal / timeline note..."
          />
          <Button
            variant="secondary"
            size="sm"
            loading={mutation.isPending}
            disabled={mutation.isPending}
            onClick={() => {
              setValidationError(null);
              mutation.mutate({
                to_status: "under_review",
                note: reviewNote.trim() || null,
              });
            }}
          >
            Mark under review
          </Button>
        </div>
      ) : null}

      {allowed.has("needs_evidence") ? (
        <div className="space-y-2.5 border-t border-line pt-4">
          <Label htmlFor="admin-evidence-note" required>
            Request evidence (shown to both parties)
          </Label>
          <Textarea
            id="admin-evidence-note"
            rows={2}
            maxLength={1000}
            value={evidenceNote}
            onChange={(e) => setEvidenceNote(e.target.value)}
            placeholder="Tell the buyer or seller what photos or details to upload..."
          />
          <Button
            variant="secondary"
            size="sm"
            loading={mutation.isPending}
            disabled={mutation.isPending}
            onClick={handleNeedsEvidence}
          >
            Request evidence
          </Button>
        </div>
      ) : null}

      {allowed.has("resolved") ? (
        <div className="space-y-4 border-t border-line pt-4">
          <div>
            <Label required>Resolution</Label>
            <RadioGroup
              name="dispute-resolution"
              value={resolution}
              onChange={(val) => setResolution(val as DisputeResolution)}
              options={RESOLUTION_OPTIONS}
              className="mt-2 grid gap-2 sm:grid-cols-2"
            />
          </div>

          {resolution === "partial_refund" ? (
            <div className="max-w-xs">
              <Label htmlFor="partial-refund-rupees" required>
                Partial refund amount (₹)
              </Label>
              <Input
                id="partial-refund-rupees"
                type="number"
                inputMode="numeric"
                min={1}
                step="1"
                value={partialRupees}
                onChange={(e) => setPartialRupees(e.target.value)}
                placeholder={`Less than ${Math.round(dispute.order.total_paise / 100)}`}
                className="mt-1.5 tabular-nums"
              />
              <p className="mt-1 text-xs text-ink-muted">
                Must be less than order total (
                {formatINR(dispute.order.total_paise)}).
              </p>
            </div>
          ) : null}

          <div>
            <Label htmlFor="admin-decision-note" required>
              Decision note
            </Label>
            <Textarea
              id="admin-decision-note"
              rows={3}
              maxLength={2000}
              value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value)}
              placeholder="Explain the outcome clearly for both parties..."
              className="mt-1.5"
            />
          </div>

          <Button
            variant="primary"
            loading={mutation.isPending}
            disabled={mutation.isPending}
            onClick={handleResolve}
          >
            Resolve dispute
          </Button>
        </div>
      ) : null}
    </section>
  );
}
