"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Heart,
  MessageSquare,
  Pencil,
  RotateCcw,
  Shirt,
  Tag,
  Trash2,
} from "lucide-react";
import { formatINR } from "@/lib/format";
import type { SellerListingOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";

export interface SellerListingRowProps {
  item: SellerListingOut;
  busy: boolean;
  onUnpublish: (item: SellerListingOut) => void;
  onRequestMarkSold: (item: SellerListingOut) => void;
  onRequestDelete: (item: SellerListingOut) => void;
}

export function SellerListingRow({
  item,
  busy,
  onUnpublish,
  onRequestMarkSold,
  onRequestDelete,
}: SellerListingRowProps) {
  const isDraft = item.status === "draft";
  const isActive = item.status === "active";
  const titleHref = isDraft ? `/sell/${item.id}` : `/items/${item.id}`;

  return (
    <li className="flex flex-col justify-between gap-4 rounded-[8px] border border-line bg-surface p-4 lg:flex-row lg:items-center">
      <div className="flex min-w-0 items-start gap-4">
        <Link
          href={titleHref}
          className="h-20 w-16 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted"
        >
          {item.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image_url}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-subtle">
              <Shirt className="h-5 w-5" strokeWidth={1.5} />
            </div>
          )}
        </Link>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={titleHref}
              className="truncate font-medium text-ink hover:text-sage"
            >
              {item.title}
            </Link>
            {item.is_sample ? <Badge variant="outline">Sample</Badge> : null}
          </div>

          <p className="text-sm font-medium tabular-nums text-ink">
            {item.price_paise !== null
              ? formatINR(item.price_paise)
              : "Price not set"}
            {item.size_label ? (
              <span className="ml-2 text-xs font-normal text-ink-muted">
                Size {item.size_label}
              </span>
            ) : null}
            {item.condition_label ? (
              <span className="ml-2 text-xs font-normal text-ink-muted">
                · {item.condition_label}
              </span>
            ) : null}
          </p>

          {isDraft ? (
            <p className="text-xs text-ink-muted">
              {item.publish_problems.length === 0
                ? "Ready to publish"
                : `${item.publish_problems.length} ${
                    item.publish_problems.length === 1 ? "item" : "items"
                  } left to publish`}
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {item.analytics.views} views
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                {item.analytics.wishlists} saves
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {item.analytics.conversations} chats
              </span>
              <span className="inline-flex items-center gap-1">
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                {item.analytics.offers} offers
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3 lg:border-t-0 lg:pt-0">
        {isDraft ? (
          <Link
            href={`/sell/${item.id}`}
            className={buttonClasses({ variant: "primary", size: "sm" })}
          >
            Finish
          </Link>
        ) : null}

        {isActive ? (
          <>
            <Link
              href={`/sell/${item.id}`}
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </Link>
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => onRequestMarkSold(item)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Mark sold elsewhere
            </Button>
            <Button
              variant="ghost"
              size="sm"
              loading={busy}
              onClick={() => onUnpublish(item)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Move to drafts
            </Button>
          </>
        ) : null}

        {isDraft || isActive ? (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => onRequestDelete(item)}
            className="text-danger hover:bg-danger/10"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete
          </Button>
        ) : (
          <Link
            href={`/items/${item.id}`}
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            View listing
          </Link>
        )}
      </div>
    </li>
  );
}
