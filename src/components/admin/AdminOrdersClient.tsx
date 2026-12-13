"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getAdminOrders } from "@/lib/api/admin";
import { formatDate, formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { orderStatusVariant } from "@/components/orders/OrderSummaryRow";

export function AdminOrdersClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statusFilter = searchParams.get("status") ?? "";
  const [searchInput, setSearchInput] = useState(searchParams.get("q") ?? "");
  const [q, setQ] = useState(searchParams.get("q") ?? "");

  const {
    data: orders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "orders", q, statusFilter],
    queryFn: ({ signal }) =>
      getAdminOrders(
        { q: q || undefined, status: statusFilter || undefined },
        signal,
      ),
  });

  const updateUrl = (nextQ: string, nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextQ) params.set("q", nextQ);
    if (nextStatus) params.set("status", nextStatus);
    const qs = params.toString();
    router.replace(qs ? `/admin/orders?${qs}` : "/admin/orders", {
      scroll: false,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-ink">Orders</h1>
          <p className="text-xs text-ink-muted">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = searchInput.trim();
            setQ(trimmed);
            updateUrl(trimmed, statusFilter);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Order number or user..."
            aria-label="Search orders"
            className="h-9 w-52 text-xs"
          />
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => updateUrl(q, e.target.value)}
            className="h-9 w-40 text-xs"
          >
            <option value="">All statuses</option>
            <option value="pending_payment">Pending payment</option>
            <option value="placed">Placed</option>
            <option value="seller_confirmed">Seller confirmed</option>
            <option value="ready_for_pickup">Ready for pickup</option>
            <option value="picked_up">Picked up</option>
            <option value="in_transit">In transit</option>
            <option value="delivered">Delivered</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
          <Button type="submit" variant="secondary" size="sm">
            Filter
          </Button>
        </form>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-[6px]" />
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert error={error} fallbackMessage="Could not load orders." />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders match"
          description="Adjust your search or status filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-[6px] border border-line bg-surface">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-background/60 text-ink-subtle">
                <th className="px-3 py-2.5 font-semibold">Order</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Buyer</th>
                <th className="px-3 py-2.5 font-semibold">Seller</th>
                <th className="px-3 py-2.5 font-semibold">Items</th>
                <th className="px-3 py-2.5 font-semibold">Total</th>
                <th className="px-3 py-2.5 font-semibold">Created</th>
                <th className="px-3 py-2.5 text-right font-semibold">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-background/40">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-semibold text-ink hover:text-sage hover:underline"
                      >
                        {order.order_number}
                      </Link>
                      {order.is_sample ? (
                        <Badge variant="outline">Sample</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge variant={orderStatusVariant(order.status)}>
                      {order.status_label}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-ink">{order.buyer_name}</td>
                  <td className="px-3 py-2.5 text-ink-muted">
                    {order.seller_name}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-ink-muted">
                    {order.items}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums font-medium text-ink">
                    {formatINR(order.total_paise)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-ink-muted">
                    {formatDate(order.created_at)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-ink underline-offset-4 hover:text-sage hover:underline"
                    >
                      Open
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
