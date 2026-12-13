"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getMeta } from "@/lib/api/catalog";
import { addDisputeEvidence, openDispute } from "@/lib/api/disputes";
import { getOrder } from "@/lib/api/orders";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { FieldError } from "@/components/ui/FieldError";
import { Label } from "@/components/ui/Label";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import {
  computeAllowedDisputeReasons,
  DisputePhotoPicker,
  DisputeReasonSection,
} from "./DisputeFormSections";

export function NewDisputeClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const orderId = searchParams.get("order") ?? "";

  const [nowMs] = useState<number>(() => Date.now());
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [photoNote, setPhotoNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      const target = orderId
        ? `/disputes/new?order=${encodeURIComponent(orderId)}`
        : "/disputes/new";
      router.replace(`/login?next=${encodeURIComponent(target)}`);
    }
  }, [authLoading, user, router, orderId]);

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["order", orderId, user?.id],
    queryFn: ({ signal }) => getOrder(orderId, signal),
    enabled: Boolean(user) && Boolean(orderId),
    retry: false,
  });

  const allowedReasons = useMemo(() => {
    if (!order) return new Set<string>();
    return computeAllowedDisputeReasons(order, nowMs);
  }, [order, nowMs]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setSubmitError(null);

    if (!selectedReason || !allowedReasons.has(selectedReason)) {
      setFormError("Select a reason that applies to this order.");
      return;
    }
    const trimmed = description.trim();
    if (trimmed.length < 20) {
      setFormError("Describe the problem in at least 20 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const dispute = await openDispute(orderId, {
        reason: selectedReason,
        description: trimmed,
      });

      let uploadWarning = false;
      for (let i = 0; i < files.length; i += 1) {
        try {
          await addDisputeEvidence(dispute.id, {
            file: files[i],
            note: i === 0 && photoNote.trim() ? photoNote.trim() : null,
          });
        } catch {
          uploadWarning = true;
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      await queryClient.invalidateQueries({ queryKey: ["disputes"] });

      toast({
        title: uploadWarning
          ? "Report submitted — some photos could not upload"
          : "Report submitted",
        description: uploadWarning
          ? "You can add photos on the report page."
          : undefined,
        tone: uploadWarning ? "neutral" : "success",
      });
      router.push(`/disputes/${dispute.id}`);
    } catch (err) {
      setSubmitError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <Container className="max-w-2xl py-10">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-6 h-80 w-full rounded-[8px]" />
      </Container>
    );
  }

  if (!orderId) {
    return (
      <Container className="max-w-2xl py-10">
        <EmptyState
          title="Choose an order to report"
          description="Open one of your orders and select Report a problem."
          action={
            <Link
              href="/account/orders"
              className={buttonClasses({ variant: "primary" })}
            >
              View your orders
            </Link>
          }
        />
      </Container>
    );
  }

  if (isLoading) {
    return (
      <Container className="max-w-2xl py-10">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-6 h-80 w-full rounded-[8px]" />
      </Container>
    );
  }

  if (isError || !order) {
    return (
      <Container className="max-w-2xl py-10">
        <ApiErrorAlert
          error={error}
          fallbackMessage="Could not load this order."
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void refetch()}
          className="mt-4"
        >
          Try again
        </Button>
      </Container>
    );
  }

  if (order.dispute_id) {
    return (
      <Container className="max-w-2xl py-10">
        <EmptyState
          title="A report is already open for this order"
          description={`Order ${order.order_number} already has a buyer-protection report.`}
          action={
            <Link
              href={`/disputes/${order.dispute_id}`}
              className={buttonClasses({ variant: "primary" })}
            >
              View report
            </Link>
          }
        />
      </Container>
    );
  }

  const reasons = meta?.dispute_reasons ?? [];
  const isEligible = allowedReasons.size > 0;

  return (
    <Container className="max-w-2xl py-8 sm:py-10">
      <Link
        href={`/account/orders/${order.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to order {order.order_number}
      </Link>

      <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
        Report a problem
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Order {order.order_number} · {formatINR(order.total_paise)} ·{" "}
        {order.status_label}
      </p>

      <div className="mt-5 flex items-start gap-3 rounded-[8px] border border-line bg-surface p-4 text-xs leading-relaxed text-ink-muted">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-sage-hover"
          aria-hidden="true"
        />
        <p>
          LOOP reviews evidence from both of you. Outcomes can be a full refund,
          a partial refund, a return and refund, or no refund. We don&apos;t
          promise a refund before reviewing.
        </p>
      </div>

      {!isEligible ? (
        <div className="mt-6 rounded-[8px] border border-line bg-surface p-6">
          <h2 className="font-serif text-xl font-normal text-ink">
            This order isn&apos;t eligible for a report right now
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Reports can be opened for missing parcels after seller confirmation,
            or within 48 hours of delivery.
          </p>
          <Link
            href={`/account/orders/${order.id}`}
            className={buttonClasses({
              variant: "secondary",
              size: "sm",
              className: "mt-4",
            })}
          >
            Back to order
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
          <ApiErrorAlert error={submitError} />

          <DisputeReasonSection
            reasons={reasons}
            allowedReasons={allowedReasons}
            selectedReason={selectedReason}
            onSelect={setSelectedReason}
          />

          <section className="space-y-4 rounded-[8px] border border-line bg-surface p-5 sm:p-6">
            <div>
              <Label htmlFor="dispute-description" required>
                Describe the problem
              </Label>
              <Textarea
                id="dispute-description"
                rows={5}
                maxLength={3000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain clearly what happened — for example, how the item differs from the listing photos, measurements, or condition card."
                className="mt-1.5"
              />
              <p className="mt-1.5 text-xs text-ink-muted">
                Minimum 20 characters ({description.trim().length}/20). Both the
                seller and LOOP&apos;s review team will read this.
              </p>
            </div>

            <DisputePhotoPicker
              files={files}
              photoNote={photoNote}
              onFilesChange={setFiles}
              onPhotoNoteChange={setPhotoNote}
            />
          </section>

          <FieldError message={formError ?? undefined} />

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              href={`/account/orders/${order.id}`}
              className={buttonClasses({ variant: "secondary" })}
            >
              Cancel
            </Link>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              disabled={submitting}
            >
              Submit report
            </Button>
          </div>
        </form>
      )}
    </Container>
  );
}
