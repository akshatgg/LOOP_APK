"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { getDispute } from "@/lib/api/disputes";
import { useAuth } from "@/lib/auth";
import { formatDateTime, formatINR } from "@/lib/format";
import type { DisputeStatus } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductImage } from "@/components/product/ProductImage";
import {
  DisputeEvidenceSection,
  partyLabel,
} from "./DisputeEvidenceSection";
import { DisputeResolutionCard, DisputeStepper } from "./DisputeStepper";

function disputeBadgeVariant(status: DisputeStatus): BadgeVariant {
  switch (status) {
    case "resolved":
      return "sage";
    case "needs_evidence":
      return "warning";
    default:
      return "neutral";
  }
}

export function DisputeDetailClient({ disputeId }: { disputeId: string }) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(
        `/login?next=${encodeURIComponent(`/disputes/${disputeId}`)}`,
      );
    }
  }, [authLoading, user, router, disputeId]);

  const {
    data: dispute,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["dispute", disputeId, user?.id],
    queryFn: ({ signal }) => getDispute(disputeId, signal),
    enabled: Boolean(user),
    retry: false,
  });

  if (authLoading || !user || isLoading) {
    return (
      <Container className="max-w-3xl py-10">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-6 h-80 w-full rounded-[8px]" />
      </Container>
    );
  }

  if (isError || !dispute) {
    return (
      <Container className="max-w-3xl py-10">
        <ApiErrorAlert
          error={error}
          fallbackMessage="Could not load this report."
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

  const orderLink =
    dispute.role === "seller"
      ? `/seller/orders/${dispute.order.id}`
      : `/account/orders/${dispute.order.id}`;

  return (
    <Container className="max-w-3xl space-y-6 py-8 sm:py-10">
      <div>
        <Link
          href="/account/disputes"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All buyer-protection reports
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Order {dispute.order.order_number}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
              {dispute.reason_label}
            </h1>
          </div>
          <Badge variant={disputeBadgeVariant(dispute.status)}>
            {dispute.status_label}
          </Badge>
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          Opened {formatDateTime(dispute.created_at)}
        </p>
      </div>

      <DisputeStepper dispute={dispute} />
      <DisputeResolutionCard dispute={dispute} />

      <section className="space-y-5 rounded-[8px] border border-line bg-surface p-5 sm:p-6">
        <div>
          <h2 className="font-serif text-xl font-normal text-ink">
            Report details
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
            {dispute.description}
          </p>
        </div>

        <div className="border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Order {dispute.order.order_number}
            </p>
            <Link
              href={orderLink}
              className="text-xs font-medium text-ink underline underline-offset-4 hover:text-sage"
            >
              View order
            </Link>
          </div>

          <ul className="mt-3 space-y-2.5">
            {dispute.order.items.map((item) => (
              <li key={item.product_id} className="flex items-center gap-3">
                <div className="w-12 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted">
                  <ProductImage
                    src={item.image_url}
                    alt={item.title}
                    aspectClassName="aspect-[4/5]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {item.title}
                  </p>
                  <p className="text-xs tabular-nums text-ink-muted">
                    {formatINR(item.price_paise)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DisputeEvidenceSection dispute={dispute} userId={user.id} />

      <section
        aria-label="Case history"
        className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
      >
        <h2 className="font-serif text-xl font-normal text-ink">Timeline</h2>
        <ul className="mt-4 space-y-3">
          {dispute.events.map((ev, idx) => (
            <li
              key={`${ev.to_status}-${ev.at}-${idx}`}
              className="rounded-[4px] border border-line bg-background/60 px-3.5 py-2.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-ink">
                  {ev.label} · {partyLabel(ev.by)}
                </span>
                <span className="text-ink-subtle">{formatDateTime(ev.at)}</span>
              </div>
              {ev.note ? (
                <p className="mt-1 leading-relaxed text-ink-muted">{ev.note}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
