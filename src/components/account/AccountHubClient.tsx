"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Heart,
  MessageSquare,
  Package,
  Ruler,
  Shield,
  Store,
  User as UserIcon,
} from "lucide-react";
import { getConversations } from "@/lib/api/conversations";
import { getMyOrders } from "@/lib/api/orders";
import { getWishlist } from "@/lib/api/wishlist";
import { useAuth } from "@/lib/auth";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { OrderSummaryRow } from "@/components/orders/OrderSummaryRow";
import { ProductCard } from "@/components/product/ProductCard";

export function AccountHubClient() {
  const { user } = useAuth();

  const ordersQuery = useQuery({
    queryKey: ["orders", "buyer", "all", user?.id],
    queryFn: ({ signal }) => getMyOrders(undefined, signal),
    enabled: Boolean(user),
  });

  const wishlistQuery = useQuery({
    queryKey: ["wishlist", user?.id],
    queryFn: ({ signal }) => getWishlist(signal),
    enabled: Boolean(user),
  });

  const conversationsQuery = useQuery({
    queryKey: ["conversations", user?.id],
    queryFn: ({ signal }) => getConversations(signal),
    enabled: Boolean(user),
  });

  if (!user) return null;

  const firstName = user.display_name.trim().split(/\s+/)[0] || user.display_name;
  const recentOrders = (ordersQuery.data ?? []).slice(0, 3);
  const wishlistPreview = (wishlistQuery.data ?? []).slice(0, 4);
  const unreadCount = (conversationsQuery.data ?? []).filter(
    (c) => c.unread,
  ).length;

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
            Welcome back
          </p>
          <h1 className="mt-1 font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            Hello, {firstName}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>{[user.email, user.city].filter(Boolean).join(" · ")}</span>
            {user.phone_verified ? (
              <Badge variant="sage">Phone verified</Badge>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/members/${user.id}`}
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            <UserIcon className="h-4 w-4" aria-hidden="true" />
            Public profile
          </Link>
          {user.role === "admin" ? (
            <Link
              href="/admin"
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              Admin
            </Link>
          ) : null}
        </div>
      </div>

      {/* Quick cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/inbox"
          className="group flex flex-col justify-between rounded-[8px] border border-line bg-surface p-5 transition-colors duration-150 hover:border-ink-subtle"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-muted">Messages</span>
            <MessageSquare className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
          </div>
          <div className="mt-3">
            {conversationsQuery.isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <p className="font-serif text-2xl font-normal tabular-nums text-ink group-hover:text-sage">
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : "No unread messages"}
              </p>
            )}
            <p className="mt-1 text-xs text-ink-muted">
              View conversations and offers
            </p>
          </div>
        </Link>

        <Link
          href="/account/measurements"
          className="group flex flex-col justify-between rounded-[8px] border border-line bg-surface p-5 transition-colors duration-150 hover:border-ink-subtle"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-muted">
              Fit Confidence
            </span>
            <Ruler className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <p className="font-serif text-2xl font-normal text-ink group-hover:text-sage">
              Saved measurements
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Compare listings against garments you own
            </p>
          </div>
        </Link>

        <Link
          href="/seller"
          className="group flex flex-col justify-between rounded-[8px] border border-sage/40 bg-sage-soft/30 p-5 transition-colors duration-150 hover:border-sage"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-sage-hover">
              Selling on LOOP
            </span>
            <Store className="h-4 w-4 text-sage-hover" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <p className="font-serif text-2xl font-normal text-ink">
                Seller hub
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Listings, orders, and payouts
              </p>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-sage-hover transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>
        </Link>
      </div>

      {/* Recent orders */}
      <section aria-label="Recent orders" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
            Recent orders
          </h2>
          <Link
            href="/account/orders"
            className="text-sm font-medium text-ink underline underline-offset-4 hover:text-sage"
          >
            View all orders
          </Link>
        </div>

        {ordersQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-[8px]" />
            ))}
          </div>
        ) : ordersQuery.isError ? (
          <ApiErrorAlert
            error={ordersQuery.error}
            fallbackMessage="Could not load recent orders."
          />
        ) : recentOrders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="Orders you place on LOOP appear here with live tracking."
            icon={<Package className="h-5 w-5" />}
            action={
              <Link
                href="/explore"
                className={buttonClasses({ variant: "primary", size: "sm" })}
              >
                Explore pieces
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {recentOrders.map((order) => (
              <OrderSummaryRow
                key={order.id}
                order={order}
                basePath="/account/orders"
              />
            ))}
          </ul>
        )}
      </section>

      {/* Wishlist preview */}
      <section aria-label="Saved wishlist" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
            Saved pieces
          </h2>
          <Link
            href="/account/wishlist"
            className="text-sm font-medium text-ink underline underline-offset-4 hover:text-sage"
          >
            View wishlist
          </Link>
        </div>

        {wishlistQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] w-full rounded-[8px]" />
            ))}
          </div>
        ) : wishlistQuery.isError ? (
          <ApiErrorAlert
            error={wishlistQuery.error}
            fallbackMessage="Could not load wishlist."
          />
        ) : wishlistPreview.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart on any listing to keep track of pieces you like."
            icon={<Heart className="h-5 w-5" />}
            action={
              <Link
                href="/explore"
                className={buttonClasses({ variant: "secondary", size: "sm" })}
              >
                Browse listings
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            {wishlistPreview.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
