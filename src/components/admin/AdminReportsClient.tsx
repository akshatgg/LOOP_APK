"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAdminReports, resolveAdminReport } from "@/lib/api/admin";
import { formatDateTime } from "@/lib/format";
import type { AdminReportOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { ReasonModal } from "./ReasonModal";

function reportBadgeVariant(status: AdminReportOut["status"]): BadgeVariant {
  switch (status) {
    case "actioned":
      return "sage";
    case "dismissed":
      return "neutral";
    default:
      return "warning";
  }
}

export function AdminReportsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const statusFilter = searchParams.get("status") ?? "open";
  const [modalTarget, setModalTarget] = useState<{
    report: AdminReportOut;
    action: "actioned" | "dismissed";
  } | null>(null);
  const [modalError, setModalError] = useState<unknown>(null);

  const {
    data: reports = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "reports", statusFilter],
    queryFn: ({ signal }) =>
      getAdminReports(statusFilter === "all" ? undefined : statusFilter, signal),
  });

  const resolveMutation = useMutation({
    mutationFn: ({
      id,
      status,
      note,
    }: {
      id: string;
      status: "actioned" | "dismissed";
      note: string;
    }) => resolveAdminReport(id, { status, note: note || null }),
    onMutate: () => setModalError(null),
    onSuccess: async (_, vars) => {
      setModalTarget(null);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast({
        title:
          vars.status === "actioned" ? "Report actioned" : "Report dismissed",
        tone: "success",
      });
    },
    onError: (err) => setModalError(err),
  });

  const handleStatusChange = (next: string) => {
    router.replace(
      next === "open"
        ? "/admin/reports"
        : `/admin/reports?status=${encodeURIComponent(next)}`,
      { scroll: false },
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-ink">Reports</h1>
          <p className="text-xs text-ink-muted">
            {reports.length} {reports.length === 1 ? "report" : "reports"}
          </p>
        </div>

        <Select
          aria-label="Filter reports by status"
          value={statusFilter}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="h-9 w-40 text-xs"
        >
          <option value="open">Open</option>
          <option value="actioned">Actioned</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All reports</option>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-56 w-full rounded-[6px]" />
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert error={error} fallbackMessage="Could not load reports." />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          title="No reports here"
          description="Reports submitted by members appear here."
        />
      ) : (
        <ul className="space-y-3">
          {reports.map((report) => {
            const targetHref =
              report.target_type === "listing"
                ? `/items/${report.target_id}`
                : `/members/${report.target_id}`;
            return (
              <li
                key={report.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-[6px] border border-line bg-surface p-4 text-xs"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="capitalize">
                      {report.target_type}
                    </Badge>
                    <Badge
                      variant={reportBadgeVariant(report.status)}
                      className="capitalize"
                    >
                      {report.status}
                    </Badge>
                    <span className="capitalize text-ink-muted">
                      {report.reason.replaceAll("_", " ")}
                    </span>
                    <span className="text-ink-subtle">
                      · by {report.reporter_name} ·{" "}
                      {formatDateTime(report.created_at)}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-ink">
                    <Link
                      href={targetHref}
                      className="underline underline-offset-4 hover:text-sage"
                    >
                      {report.target_label}
                    </Link>
                  </p>

                  {report.details ? (
                    <p className="leading-relaxed text-ink-muted">
                      {report.details}
                    </p>
                  ) : null}

                  {report.resolution_note ? (
                    <p className="rounded-[4px] bg-background/70 px-2.5 py-1.5 text-ink">
                      Note: {report.resolution_note}
                    </p>
                  ) : null}
                </div>

                {report.status === "open" ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="min-h-8 px-3 text-xs"
                      onClick={() => {
                        setModalError(null);
                        setModalTarget({ report, action: "actioned" });
                      }}
                    >
                      Action
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="min-h-8 px-3 text-xs"
                      onClick={() => {
                        setModalError(null);
                        setModalTarget({ report, action: "dismissed" });
                      }}
                    >
                      Dismiss
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <ReasonModal
        open={modalTarget !== null}
        onClose={() => setModalTarget(null)}
        title={
          modalTarget?.action === "actioned"
            ? "Mark report as actioned"
            : "Dismiss report"
        }
        description={modalTarget?.report.target_label}
        label="Resolution note"
        placeholder={
          modalTarget?.action === "actioned"
            ? "Record what action was taken..."
            : "Optional note explaining why this was dismissed..."
        }
        required={modalTarget?.action === "actioned"}
        minLength={3}
        maxLength={500}
        confirmLabel={
          modalTarget?.action === "actioned" ? "Confirm action" : "Dismiss"
        }
        confirmVariant="primary"
        pending={resolveMutation.isPending}
        error={modalError}
        onConfirm={(note) =>
          modalTarget &&
          resolveMutation.mutate({
            id: modalTarget.report.id,
            status: modalTarget.action,
            note,
          })
        }
      />
    </div>
  );
}
