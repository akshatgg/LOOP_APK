"use client";

import { MessageSquare, Star } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { ReviewOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

export interface MemberReviewsListProps {
  reviews: ReviewOut[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

export function MemberReviewsList({
  reviews,
  isLoading,
  isError,
  error,
  onRetry,
}: MemberReviewsListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-[8px]" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-3">
        <ApiErrorAlert error={error} fallbackMessage="Could not load reviews." />
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        description="Reviews from completed purchases will appear here."
        icon={<MessageSquare className="h-5 w-5" />}
      />
    );
  }

  return (
    <ul className="space-y-3">
      {reviews.map((review) => {
        const reviewerInitial =
          review.reviewer.display_name.trim().slice(0, 1).toUpperCase() || "L";
        return (
          <li
            key={review.id}
            className="rounded-[8px] border border-line bg-surface p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {review.reviewer.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={review.reviewer.avatar_url}
                    alt={review.reviewer.display_name}
                    className="h-9 w-9 rounded-full border border-line object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-surface-muted text-xs font-semibold text-ink">
                    {reviewerInitial}
                  </span>
                )}
                <div>
                  <p className="text-sm font-medium text-ink">
                    {review.reviewer.display_name}
                  </p>
                  <p className="text-xs text-ink-subtle">
                    {formatDate(review.created_at)}
                    {review.verified_purchase ? " · Verified purchase" : ""}
                  </p>
                </div>
              </div>

              <div
                aria-label={`Rated ${review.rating} out of 5`}
                className="flex items-center gap-0.5 text-ink"
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="h-3.5 w-3.5"
                    fill={idx < review.rating ? "currentColor" : "none"}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            {review.body ? (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {review.body}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
