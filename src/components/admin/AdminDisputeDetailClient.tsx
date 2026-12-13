"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { getAdminDispute } from "@/lib/api/admin";
import { formatDateTime, formatINR } from "@/lib/format";
import type { DisputeStatus } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { partyLabel } from "@/components/disputes/DisputeEvidenceSection";
import {
  DisputeResolutionCard,
  DisputeStepper,
} from "@/components/disputes/DisputeStepper";
import { ProductImage } from "@/components/product/ProductImage";
import { AdminDisputeDecisionPanel } from "./AdminDisputeDecisionPanel";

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

export function AdminDisputeDetailClient({ disputeId }: { disputeId: string }) {
  const {
    data: dispute,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "dispute", disputeId],
    queryFn: ({ signal }) => getAdminDispute(disputeId, signal),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-72 w-full rounded-[8px]" />
      </div>
    );
  }

  if (isError || !dispute) {
    return (
      <div className="max-w-2xl space-y-4">
        <Link
          href="/admin/disputes"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to disputes
        </Link>
        <ApiErrorAlert
          error={error}
          fallbackMessage="Could not load this dispute."
        />
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/disputes"
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to disputes queue
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Order {dispute.order.order_number} ·{" "}
              {formatINR(dispute.order.total_paise)}
            </p>
            <h1 className="mt-1 font-serif text-2xl font-normal text-ink">
              {dispute.reason_label}
            </h1>
          </div>
          <Badge variant={disputeBadgeVariant(dispute.status)}>
            {dispute.status_label}
          </Badge>
        </div>

        <p className="mt-1 text-xs text-ink-muted">
          Opened {formatDateTime(dispute.created_at)}
          {dispute.buyer ? (
            <>
              {" "}
              · Buyer:{" "}
              <Link
                href={`/members/${dispute.buyer.id}`}
                className="font-medium text-ink underline underline-offset-4 hover:text-sage"
              >
                {dispute.buyer.display_name}
              </Link>
            </>
          ) : null}
          {dispute.seller ? (
            <>
              {" "}
              · Seller:{" "}
              <Link
                href={`/members/${dispute.seller.id}`}
                className="font-medium text-ink underline underline-offset-4 hover:text-sage"
              >
                {dispute.seller.display_name}
              </Link>
            </>
          ) : null}
        </p>
      </div>

      <DisputeStepper dispute={dispute} />
      <DisputeResolutionCard dispute={dispute} />

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-4 rounded-[8px] border border-line bg-surface p-5">
            <div>
              <h2 className="font-serif text-lg font-normal text-ink">
                Buyer&apos;s report
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {dispute.description}
              </p>
            </div>

            <div className="border-t border-line pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                  Order {dispute.order.order_number}
                </span>
                <Link
                  href={`/admin/orders/${dispute.order.id}`}
                  className="text-xs font-medium text-ink underline underline-offset-4 hover:text-sage"
                >
                  Open order
                </Link>
              </div>
              <ul className="mt-3 space-y-2">
                {dispute.order.items.map((item) => (
                  <li key={item.product_id} className="flex items-center gap-3">
                    <div className="w-11 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted">
                      <ProductImage
                        src={item.image_url}
                        alt={item.title}
                        aspectClassName="aspect-[4/5]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/items/${item.product_id}`}
                        className="truncate text-sm font-medium text-ink hover:text-sage"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs tabular-nums text-ink-muted">
                        {formatINR(item.price_paise)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="rounded-[8px] border border-line bg-surface p-5">
            <h2 className="font-serif text-lg font-normal text-ink">
              Submitted evidence ({dispute.evidence.length})
            </h2>
            {dispute.evidence.length === 0 ? (
              <p className="mt-2 text-xs text-ink-muted">
                No photos or notes uploaded yet.
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {dispute.evidence.map((ev) => (
                  <div
                    key={ev.id}
                    className="overflow-hidden rounded-[6px] border border-line bg-background/50"
                  >
                    {ev.url ? (
                      <div className="aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ev.url}
                          alt={ev.note || "Evidence"}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="p-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold text-ink">
                          {partyLabel(ev.from)}
                        </span>
                        <span className="text-ink-subtle">
                          {formatDateTime(ev.at)}
                        </span>
                      </div>
                      {ev.note ? (
                        <p className="mt-1 text-ink-muted">{ev.note}</p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[8px] border border-line bg-surface p-5">
            <h2 className="font-serif text-lg font-normal text-ink">
              Case timeline
            </h2>
            <ul className="mt-3 space-y-2.5">
              {dispute.events.map((ev, idx) => (
                <li
                  key={`${ev.to_status}-${ev.at}-${idx}`}
                  className="rounded-[4px] border border-line bg-background/60 px-3 py-2 text-xs"
                >
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-ink">
                      {ev.label} · {partyLabel(ev.by)}
                    </span>
                    <span className="text-ink-subtle">
                      {formatDateTime(ev.at)}
                    </span>
                  </div>
                  {ev.note ? (
                    <p className="mt-1 text-ink-muted">{ev.note}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="lg:col-span-5">
          <AdminDisputeDecisionPanel dispute={dispute} />
        </div>
      </div>
    </div>
  );
}
