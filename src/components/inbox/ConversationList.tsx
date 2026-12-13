"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { ConversationSummaryOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductImage } from "@/components/product/ProductImage";

export interface ConversationListProps {
  conversations: ConversationSummaryOut[];
  activeId?: string;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

export function ConversationList({
  conversations,
  activeId,
  isLoading,
  isError,
  error,
  onRetry,
}: ConversationListProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 p-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-20 w-full rounded-[6px]" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-3 p-4">
        <ApiErrorAlert
          error={error}
          fallbackMessage="Could not load your messages."
        />
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          title="No messages yet"
          description="Ask a seller about measurements, photos, or make an offer on any piece."
          icon={<MessageSquare className="h-5 w-5" />}
          action={
            <Link
              href="/explore"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              Explore pieces
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {conversations.map((conv) => {
        const selected = conv.id === activeId;
        const preview = conv.last_message
          ? `${conv.last_message.mine ? "You: " : ""}${conv.last_message.body}`
          : "No messages yet";

        return (
          <li key={conv.id}>
            <Link
              href={`/inbox/${conv.id}`}
              className={cn(
                "flex items-start gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-surface-muted/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
                selected && "bg-sage-soft/35",
              )}
            >
              <div className="relative w-12 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted">
                <ProductImage
                  src={conv.product?.image_url}
                  alt={conv.product?.title ?? conv.other.display_name}
                  aspectClassName="aspect-[4/5]"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {conv.unread ? (
                      <span
                        aria-label="Unread"
                        className="h-2 w-2 shrink-0 rounded-full bg-sage"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "truncate text-sm text-ink",
                        conv.unread ? "font-semibold" : "font-medium",
                      )}
                    >
                      {conv.other.display_name}
                    </span>
                  </div>

                  {conv.last_message_at ? (
                    <span className="shrink-0 text-[11px] text-ink-subtle">
                      {timeAgo(conv.last_message_at)}
                    </span>
                  ) : null}
                </div>

                {conv.product ? (
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {conv.product.title}
                  </p>
                ) : null}

                <p
                  className={cn(
                    "mt-1 line-clamp-1 text-xs",
                    conv.unread ? "font-medium text-ink" : "text-ink-subtle",
                  )}
                >
                  {preview}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
