"use client";

import { useQuery } from "@tanstack/react-query";
import { getAdminAuditLogs } from "@/lib/api/admin";
import { formatDateTime } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

export function AdminAuditLogsClient() {
  const {
    data: logs = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "audit-logs"],
    queryFn: ({ signal }) => getAdminAuditLogs(signal),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl font-normal text-ink">Audit log</h1>
        <p className="text-xs text-ink-muted">
          Recorded admin mutations in reverse chronological order.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-[6px]" />
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load audit log."
          />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit entries yet"
          description="Admin actions will be recorded here."
        />
      ) : (
        <div className="overflow-x-auto rounded-[6px] border border-line bg-surface">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-background/60 text-ink-subtle">
                <th className="px-3 py-2.5 font-semibold">Time</th>
                <th className="px-3 py-2.5 font-semibold">Admin</th>
                <th className="px-3 py-2.5 font-semibold">Action</th>
                <th className="px-3 py-2.5 font-semibold">Target</th>
                <th className="px-3 py-2.5 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-background/40">
                  <td className="px-3 py-2.5 whitespace-nowrap text-ink-muted">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-ink">
                    {log.admin_name}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-ink">
                    {log.action}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-ink-muted">
                    {log.target_type} ·{" "}
                    <span className="font-mono text-[11px]">
                      {log.target_id.slice(0, 8)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    {log.details ? (
                      <pre className="max-w-md overflow-x-auto whitespace-pre-wrap rounded-[4px] bg-background/70 px-2 py-1 font-mono text-[11px] leading-relaxed text-ink-muted">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    ) : (
                      <span className="text-ink-subtle">—</span>
                    )}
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
