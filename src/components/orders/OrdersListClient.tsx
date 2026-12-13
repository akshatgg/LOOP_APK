"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { getMyOrders, getSellerOrders } from "@/lib/api/orders";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { SellerSubNav } from "@/components/seller/SellerSubNav";
import { OrderSummaryRow } from "./OrderSummaryRow";

export type OrdersListMode = "buyer" | "seller";

type BuyerTab = "all" | "active" | "completed" | "cancelled";
type SellerTab = "needs_action" | "active" | "completed" | "cancelled";

const BUYER_TABS: { id: BuyerTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "In progress" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

const SELLER_TABS: { id: SellerTab; label: string }[] = [
  { id: "needs_action", label: "Needs action" },
  { id: "active", label: "In progress" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export function OrdersListClient({ mode }: { mode: OrdersListMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const rawTab = searchParams.get("status");
  const buyerTab: BuyerTab =
    rawTab === "active" || rawTab === "completed" || rawTab === "cancelled"
      ? rawTab
      : "all";
  const sellerTab: SellerTab =
    rawTab === "needs_action" ||
    rawTab === "active" ||
    rawTab === "completed" ||
    rawTab === "cancelled"
      ? rawTab
      : "needs_action";

  const basePath = mode === "seller" ? "/seller/orders" : "/account/orders";

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(basePath)}`);
    }
  }, [authLoading, user, router, basePath]);

  const {
    data: orders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "orders",
      mode,
      mode === "buyer" ? buyerTab : "all",
      user?.id,
    ],
    queryFn: ({ signal }) => {
      if (mode === "seller") {
        return getSellerOrders(undefined, signal);
      }
      return getMyOrders(buyerTab === "all" ? undefined : buyerTab, signal);
    },
    enabled: Boolean(user),
  });

  const filteredOrders = useMemo(() => {
    if (mode === "buyer") return orders;
    switch (sellerTab) {
      case "needs_action":
        return orders.filter((order) => order.needs_action);
      case "active":
        return orders.filter(
          (order) =>
            order.status !== "completed" && order.status !== "cancelled",
        );
      case "completed":
        return orders.filter((order) => order.status === "completed");
      case "cancelled":
        return orders.filter((order) => order.status === "cancelled");
    }
  }, [mode, orders, sellerTab]);

  const tabs = mode === "seller" ? SELLER_TABS : BUYER_TABS;
  const activeTab = mode === "seller" ? sellerTab : buyerTab;

  const switchTab = (tabId: string) => {
    const query =
      mode === "buyer" && tabId === "all"
        ? ""
        : `?status=${encodeURIComponent(tabId)}`;
    router.replace(`${basePath}${query}`, { scroll: false });
  };

  if (authLoading || !user) {
    const skeleton = (
      <div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-6 h-12 w-full" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-[8px]" />
          ))}
        </div>
      </div>
    );
    return mode === "seller" ? (
      <Container className="py-10">{skeleton}</Container>
    ) : (
      skeleton
    );
  }

  const content = (
    <>
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            {mode === "seller" ? "Seller orders" : "Your orders"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {mode === "seller"
              ? "Confirm incoming orders, mark parcels ready, and track delivery."
              : "Track deliveries, complete orders, or report an issue."}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Order status"
          className="mb-6 flex overflow-x-auto border-b border-line no-scrollbar"
        >
          {tabs.map((tab) => {
            const selected = tab.id === activeTab;
            const count =
              mode === "seller" && tab.id === "needs_action"
                ? orders.filter((order) => order.needs_action).length
                : 0;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => switchTab(tab.id)}
                className={cn(
                  "min-h-11 shrink-0 border-b-2 px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
                  selected
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-muted hover:text-ink",
                )}
              >
                <span>{tab.label}</span>
                {count > 0 ? (
                  <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-warning/15 px-1.5 text-xs font-semibold text-warning tabular-nums">
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-[8px]" />
            ))}
          </div>
        ) : isError ? (
          <div className="space-y-4">
            <ApiErrorAlert
              error={error}
              fallbackMessage="Could not load orders."
            />
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            title="No orders here"
            description={
              mode === "seller"
                ? sellerTab === "needs_action"
                  ? "No orders waiting for you right now."
                  : "Orders in this status will appear here."
                : "When you buy a piece on LOOP, your orders and tracking appear here."
            }
            icon={<Package className="h-5 w-5" />}
            action={
              mode === "buyer" ? (
                <Link
                  href="/explore"
                  className={buttonClasses({ variant: "primary" })}
                >
                  Explore pieces
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="space-y-3">
            {filteredOrders.map((order) => (
              <OrderSummaryRow
                key={order.id}
                order={order}
                basePath={basePath}
              />
            ))}
          </ul>
        )}
    </>
  );

  if (mode === "seller") {
    return (
      <div>
        <SellerSubNav />
        <Container className="py-8 sm:py-10">{content}</Container>
      </div>
    );
  }

  return <div>{content}</div>;
}
