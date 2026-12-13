"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Flag, MapPin, Shirt, Star } from "lucide-react";
import { getUserListings, getUserReviews } from "@/lib/api/users";
import { useAuth } from "@/lib/auth";
import { formatMonthYear } from "@/lib/format";
import type { PublicProfile } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import { ProductCardSkeleton } from "@/components/product/ProductCardSkeleton";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ReportModal } from "@/components/shared/ReportModal";
import { MemberReviewsList } from "./MemberReviewsList";

const PAGE_SIZE = 24;

export function MemberProfileClient({ profile }: { profile: PublicProfile }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const [reportOpen, setReportOpen] = useState(false);

  const isSelf = user?.id === profile.id;
  const initial = profile.display_name.trim().slice(0, 1).toUpperCase() || "L";
  const hasRating = profile.rating_avg !== null && profile.rating_count > 0;

  const {
    data: listingsData,
    isLoading: listingsLoading,
    isError: listingsError,
    error: listingsErrObj,
    refetch: refetchListings,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["member-listings", profile.id],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getUserListings(profile.id, pageParam, PAGE_SIZE, signal),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.page_size;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
  });

  const {
    data: reviews = [],
    isLoading: reviewsLoading,
    isError: reviewsError,
    error: reviewsErrObj,
    refetch: refetchReviews,
  } = useQuery({
    queryKey: ["member-reviews", profile.id],
    queryFn: ({ signal }) => getUserReviews(profile.id, signal),
  });

  const listingItems = listingsData?.pages.flatMap((page) => page.items) ?? [];

  const handleReportClick = () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setReportOpen(true);
  };

  const listingsContent = listingsLoading ? (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 sm:gap-x-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  ) : listingsError ? (
    <div className="space-y-3">
      <ApiErrorAlert
        error={listingsErrObj}
        fallbackMessage="Could not load this member's listings."
      />
      <Button size="sm" variant="secondary" onClick={() => void refetchListings()}>
        Try again
      </Button>
    </div>
  ) : listingItems.length === 0 ? (
    <EmptyState
      title="No active listings"
      description={`${profile.display_name} doesn't have any live items listed right now.`}
      icon={<Shirt className="h-5 w-5" />}
    />
  ) : (
    <div className="space-y-8">
      <ProductGrid products={listingItems} />
      {hasNextPage ? (
        <div className="flex justify-center">
          <Button
            variant="secondary"
            loading={isFetchingNextPage}
            onClick={() => void fetchNextPage()}
          >
            Load more
          </Button>
        </div>
      ) : null}
    </div>
  );

  return (
    <Container className="py-8 sm:py-12">
      <header className="rounded-[8px] border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.display_name}
                className="h-16 w-16 shrink-0 rounded-full border border-line object-cover sm:h-20 sm:w-20"
              />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-muted font-serif text-2xl text-ink sm:h-20 sm:w-20">
                {initial}
              </span>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-normal tracking-tight text-ink sm:text-3xl">
                  {profile.display_name}
                </h1>
                {profile.is_sample ? <Badge variant="outline">Sample</Badge> : null}
                {profile.phone_verified ? (
                  <Badge variant="sage">Phone verified</Badge>
                ) : null}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                {profile.city ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {profile.city}
                  </span>
                ) : null}
                <span>Member since {formatMonthYear(profile.member_since)}</span>
              </div>

              {profile.bio ? (
                <p className="mt-3 max-w-xl whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
                  {profile.bio}
                </p>
              ) : null}
            </div>
          </div>

          {!isSelf ? (
            <button
              type="button"
              onClick={handleReportClick}
              className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              Report this member
            </button>
          ) : null}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-ink-subtle">Rating</dt>
            <dd className="mt-1 flex items-center gap-1 text-sm font-medium text-ink">
              <Star
                className="h-3.5 w-3.5"
                fill={hasRating ? "currentColor" : "none"}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {hasRating && profile.rating_avg !== null
                ? `${profile.rating_avg.toFixed(1)} · ${profile.rating_count} ${
                    profile.rating_count === 1 ? "review" : "reviews"
                  }`
                : "No reviews yet"}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-ink-subtle">Completed sales</dt>
            <dd className="mt-1 text-sm font-medium tabular-nums text-ink">
              {profile.completed_sales}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-ink-subtle">Active listings</dt>
            <dd className="mt-1 text-sm font-medium tabular-nums text-ink">
              {profile.active_listings}
            </dd>
          </div>

          {profile.response_rate !== null ? (
            <div>
              <dt className="text-xs text-ink-subtle">Response rate</dt>
              <dd className="mt-1 text-sm font-medium text-ink">
                Usually replies within 24 h · {profile.response_rate}%
              </dd>
            </div>
          ) : null}
        </dl>
      </header>

      <div className="mt-8">
        <Tabs
          defaultId="listings"
          items={[
            {
              id: "listings",
              label: `Listings (${profile.active_listings})`,
              content: listingsContent,
            },
            {
              id: "reviews",
              label: `Reviews (${profile.rating_count})`,
              content: (
                <MemberReviewsList
                  reviews={reviews}
                  isLoading={reviewsLoading}
                  isError={reviewsError}
                  error={reviewsErrObj}
                  onRetry={() => void refetchReviews()}
                />
              ),
            },
          ]}
        />
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="user"
        targetId={profile.id}
        targetLabel={profile.display_name}
      />
    </Container>
  );
}
