"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getAdminDisputes } from "@/lib/api/admin";
import { formatDate, formatINR } from "@/lib/format";
import type { DisputeStatus } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";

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

export function AdminDisputesClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get("status") ?? "open";

  const {
    data: disputes = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "disputes", statusFilter],
    queryFn: ({ signal }) =>
      getAdminDisputes(statusFilter === "all" ? undefined : statusFilter, signal),
  });

  const handleStatusChange = (next: string) => {
    router.replace(
      next === "open"
        ? "/admin/disputes"
        : `/admin/disputes?status=${encodeURIComponent(next)}`,
      { scroll: false },
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-ink">Disputes</h1>
          <p className="text-xs text-ink-muted">
            {disputes.length} {disputes.length === 1 ? "case" : "cases"}
          </p>
        </div>

        <Select
          aria-label="Filter disputes by status"
          value={statusFilter}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="h-9 w-44 text-xs"
        >
          <option value="open">Open queue</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under review</option>
          <option value="needs_evidence">Needs evidence</option>
          <option value="resolved">Resolved</option>
          <option value="all">All disputes</option>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-56 w-full rounded-[6px]" />
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load disputes."
          />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : disputes.length === 0 ? (
        <EmptyState
          title="No disputes in this queue"
          description="Try switching the status filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-[6px] border border-line bg-surface">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-background/60 text-ink-subtle">
                <th className="px-3 py-2.5 font-semibold">Order</th>
                <th className="px-3 py-2.5 font-semibold">Reason</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Resolution</th>
                <th className="px-3 py-2.5 font-semibold">Order total</th>
                <th className="px-3 py-2.5 font-semibold">Opened</th>
                <th className="px-3 py-2.5 text-right font-semibold">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {disputes.map((d) => (
                <tr key={d.id} className="hover:bg-background/40">
                  <td className="px-3 py-2.5 font-semibold text-ink">
                    <Link
                      href={`/admin/disputes/${d.id}`}
                      className="hover:text-sage hover:underline"
                    >
                      {d.order_number}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 capitalize text-ink-muted">
                    {d.reason.replaceAll("_", " ")}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={disputeBadgeVariant(d.status)}>
                      {d.status_label}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 capitalize text-ink-muted">
                    {d.resolution ? d.resolution.replaceAll("_", " ") : "—"}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-ink">
                    {formatINR(d.order_total_paise)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-ink-muted">
                    {formatDate(d.created_at)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/admin/disputes/${d.id}`}
                      className="font-medium text-ink underline-offset-4 hover:text-sage hover:underline"
                    >
                      Review case
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
