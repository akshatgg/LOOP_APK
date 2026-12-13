"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Eye,
  MessageSquare,
  Package,
  Tag,
  Wallet,
} from "lucide-react";
import { getSellerSummary } from "@/lib/api/listings";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { SellerSubNav } from "./SellerSubNav";

export function SellerOverviewClient() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/seller");
    }
  }, [authLoading, user, router]);

  const {
    data: summary,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["seller-summary", user?.id],
    queryFn: ({ signal }) => getSellerSummary(signal),
    enabled: Boolean(user),
  });

  if (authLoading || !user) {
    return (
      <Container className="py-10">
        <Skeleton className="h-10 w-56" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-[8px]" />
          ))}
        </div>
      </Container>
    );
  }

  return (
    <div>
      <SellerSubNav />

      <Container className="py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            Seller overview
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track your listings, incoming offers, and orders in one place.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-[8px]" />
              ))}
            </div>
            <Skeleton className="h-44 w-full rounded-[8px]" />
          </div>
        ) : isError ? (
          <div className="space-y-4">
            <ApiErrorAlert
              error={error}
              fallbackMessage="Could not load seller summary."
            />
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : summary ? (
          <div className="space-y-8">
            {/* Listings breakdown */}
            <section aria-label="Listing counts">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-serif text-xl font-normal text-ink">
                  Your listings
                </h2>
                <Link
                  href="/seller/listings"
                  className="text-sm font-medium text-ink underline underline-offset-4 hover:text-sage"
                >
                  Manage listings
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {[
                  {
                    label: "Active",
                    value: summary.listings.active,
                    href: "/seller/listings?status=active",
                  },
                  {
                    label: "Drafts",
                    value: summary.listings.draft,
                    href: "/seller/listings?status=draft",
                  },
                  {
                    label: "Reserved",
                    value: summary.listings.reserved,
                    href: "/seller/listings?status=reserved",
                  },
                  {
                    label: "Sold",
                    value: summary.listings.sold,
                    href: "/seller/listings?status=sold",
                  },
                ].map((stat) => (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    className="group rounded-[8px] border border-line bg-surface p-4 transition-colors duration-150 hover:border-ink-subtle"
                  >
                    <p className="text-xs font-medium text-ink-muted">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-serif text-3xl font-normal tabular-nums text-ink group-hover:text-sage">
                      {stat.value}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* Activity cards */}
            <section
              aria-label="Activity summary"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <Link
                href="/seller/orders"
                className="flex flex-col justify-between rounded-[8px] border border-line bg-surface p-5 transition-colors duration-150 hover:border-ink-subtle"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-muted">
                    Orders to action
                  </span>
                  <Package className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  <p className="font-serif text-3xl font-normal tabular-nums text-ink">
                    {summary.orders_to_action}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {summary.orders_in_progress} total in progress
                  </p>
                </div>
              </Link>

              <Link
                href="/seller/offers"
                className="flex flex-col justify-between rounded-[8px] border border-line bg-surface p-5 transition-colors duration-150 hover:border-ink-subtle"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-muted">
                    Pending offers
                  </span>
                  <Tag className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  <p className="font-serif text-3xl font-normal tabular-nums text-ink">
                    {summary.pending_offers}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Review buyer offers
                  </p>
                </div>
              </Link>

              <div className="flex flex-col justify-between rounded-[8px] border border-line bg-surface p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-muted">
                    Total listing views
                  </span>
                  <Eye className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                </div>
                <div className="mt-3">
                  <p className="font-serif text-3xl font-normal tabular-nums text-ink">
                    {summary.total_views}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Across all your items
                  </p>
                </div>
              </div>

              <Link
                href="/inbox"
                className="flex flex-col justify-between rounded-[8px] border border-line bg-surface p-5 transition-colors duration-150 hover:border-ink-subtle"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-muted">
                    Messages
                  </span>
                  <MessageSquare
                    className="h-4 w-4 text-ink-subtle"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-serif text-xl font-normal text-ink">
                    Open inbox
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                </div>
              </Link>
            </section>

            {/* Earnings card */}
            <section
              aria-label="Earnings"
              className="rounded-[8px] border border-line bg-surface p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Wallet className="h-5 w-5 text-ink-muted" aria-hidden="true" />
                  <h2 className="font-serif text-xl font-normal text-ink">
                    Earnings
                  </h2>
                </div>
                <Link
                  href="/seller/orders"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  View orders
                </Link>
              </div>

              <dl className="mt-5 grid gap-5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-ink-muted">Completed sales</dt>
                  <dd className="mt-1 font-serif text-2xl font-normal tabular-nums text-ink">
                    {formatINR(summary.earnings.completed_paise)}
                  </dd>
                  <dd className="mt-0.5 text-xs text-ink-subtle">
                    {summary.earnings.completed_orders}{" "}
                    {summary.earnings.completed_orders === 1
                      ? "completed order"
                      : "completed orders"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">In progress</dt>
                  <dd className="mt-1 font-serif text-2xl font-normal tabular-nums text-ink">
                    {formatINR(summary.earnings.pending_paise)}
                  </dd>
                  <dd className="mt-0.5 text-xs text-ink-subtle">
                    Orders awaiting delivery or protection window
                  </dd>
                </div>
              </dl>

              <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-ink-muted">
                Payouts aren&apos;t connected yet — amounts are what buyers paid
                for your items.
              </p>
            </section>
          </div>
        ) : null}
      </Container>
    </div>
  );
}
