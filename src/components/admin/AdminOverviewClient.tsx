"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAdminStats } from "@/lib/api/admin";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export function AdminOverviewClient() {
  const {
    data: stats,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: ({ signal }) => getAdminStats(signal),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Operations overview
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Live counts from the marketplace database.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-[6px]" />
          ))}
        </div>
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load admin stats."
          />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Users", value: stats.users, href: "/admin/users" },
              {
                label: "Suspended users",
                value: stats.suspended_users,
                href: "/admin/users?status=suspended",
              },
              {
                label: "Active listings",
                value: stats.active_listings,
                href: "/admin/listings?status=active",
              },
              {
                label: "Orders in progress",
                value: stats.orders_in_progress,
                href: "/admin/orders",
              },
              {
                label: "Completed orders",
                value: stats.completed_orders,
                href: "/admin/orders?status=completed",
              },
              {
                label: "Open disputes",
                value: stats.open_disputes,
                href: "/admin/disputes?status=open",
              },
              {
                label: "Open reports",
                value: stats.open_reports,
                href: "/admin/reports?status=open",
              },
              {
                label: "Completed order value (items)",
                value: formatINR(stats.gmv_completed_paise),
                href: "/admin/orders?status=completed",
              },
            ].map((tile) => (
              <Link
                key={tile.label}
                href={tile.href}
                className="rounded-[6px] border border-line bg-surface p-4 transition-colors duration-150 hover:border-ink-subtle"
              >
                <p className="text-xs text-ink-muted">{tile.label}</p>
                <p className="mt-2 font-serif text-2xl font-normal tabular-nums text-ink">
                  {tile.value}
                </p>
              </Link>
            ))}
          </div>

          <section className="rounded-[6px] border border-line bg-surface p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Queues &amp; tools
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { href: "/admin/disputes", label: "Disputes queue" },
                { href: "/admin/reports", label: "Reports queue" },
                { href: "/admin/orders", label: "All orders" },
                { href: "/admin/listings", label: "Moderation listings" },
                { href: "/admin/users", label: "Users" },
                { href: "/admin/audit-logs", label: "Audit log" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-[4px] border border-line-strong bg-background/60 px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
