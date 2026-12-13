"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { getMyDisputes } from "@/lib/api/disputes";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { DisputeStatus } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

function statusVariant(status: DisputeStatus): BadgeVariant {
  switch (status) {
    case "resolved":
      return "sage";
    case "needs_evidence":
      return "warning";
    default:
      return "neutral";
  }
}

export function DisputesListClient() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/account/disputes");
    }
  }, [authLoading, user, router]);

  const {
    data: disputes = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["disputes", user?.id],
    queryFn: ({ signal }) => getMyDisputes(signal),
    enabled: Boolean(user),
  });

  if (authLoading || !user) {
    return (
      <div>
        <Skeleton className="h-9 w-56" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-[8px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
          Buyer-protection reports
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Track open or resolved issues across orders you bought or sold.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-[8px]" />
          ))}
        </div>
      ) : isError ? (
        <div className="space-y-4">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load your reports."
          />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : disputes.length === 0 ? (
        <EmptyState
          title="No reports yet"
          description="If an order arrives different from its listing or doesn't arrive, you can open a report from that order's page."
          icon={<ShieldCheck className="h-5 w-5" />}
          action={
            <Link
              href="/account/orders"
              className={buttonClasses({ variant: "primary" })}
            >
              View your orders
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {disputes.map((d) => (
            <li key={d.id}>
              <Link
                href={`/disputes/${d.id}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-line bg-surface p-4 transition-colors duration-150 hover:border-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
                      Order {d.order_number}
                    </span>
                    <Badge variant={statusVariant(d.status)}>
                      {d.status_label}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {d.role}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-ink">
                    {d.reason_label}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Opened {formatDate(d.created_at)}
                    {d.resolution_label ? ` · ${d.resolution_label}` : ""}
                  </p>
                </div>

                <span className="shrink-0 text-xs font-medium text-ink underline underline-offset-4">
                  View report
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
