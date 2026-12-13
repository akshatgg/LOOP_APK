"use client";

import Link from "next/link";
import {
  Eye,
  Heart,
  MapPin,
  MessageSquare,
  Pencil,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { getColourSwatchHex } from "@/lib/colours";
import { formatINR } from "@/lib/format";
import type { ProductDetailOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";

export interface ProductInfoCardProps {
  product: ProductDetailOut;
  isWishlisted: boolean;
  wishlistCount: number;
  wishlistPending: boolean;
  addingToBag: boolean;
  onBuyNow: () => void;
  onAddToBag: () => void;
  onToggleWishlist: () => void;
  onOpenOffer: () => void;
  onOpenQuestion: () => void;
}

export function ProductInfoCard({
  product,
  isWishlisted,
  wishlistCount,
  wishlistPending,
  addingToBag,
  onBuyNow,
  onAddToBag,
  onToggleWishlist,
  onOpenOffer,
  onOpenQuestion,
}: ProductInfoCardProps) {
  const isActive = product.status === "active";
  const hasDiscount =
    product.original_price_paise !== null &&
    product.price_paise !== null &&
    product.original_price_paise > product.price_paise;
  const discountPercent =
    hasDiscount && product.original_price_paise && product.price_paise
      ? Math.round(
          ((product.original_price_paise - product.price_paise) /
            product.original_price_paise) *
            100,
        )
      : 0;

  return (
    <div className="rounded-[8px] border border-line bg-surface p-5 sm:p-6">
      {product.brand ? (
        <Link
          href={`/explore?brand=${encodeURIComponent(product.brand.slug)}`}
          className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted hover:text-sage"
        >
          {product.brand.name}
        </Link>
      ) : product.brand_name ? (
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted">
          {product.brand_name}
        </p>
      ) : null}

      <h1 className="mt-1.5 font-serif text-2xl font-normal leading-tight tracking-[-0.02em] text-ink sm:text-3xl">
        {product.title}
      </h1>

      <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
        {product.price_paise !== null ? (
          <span className="text-2xl font-semibold tabular-nums text-ink">
            {formatINR(product.price_paise)}
          </span>
        ) : null}
        {hasDiscount && product.original_price_paise !== null ? (
          <>
            <span className="text-sm tabular-nums text-ink-subtle line-through">
              {formatINR(product.original_price_paise)}
            </span>
            {discountPercent > 0 ? (
              <Badge variant="sage">{discountPercent}% below original</Badge>
            ) : null}
          </>
        ) : null}
      </div>

      {product.status === "reserved" ? (
        <div
          role="status"
          className="mt-4 rounded-[4px] border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-sm font-medium text-warning"
        >
          Someone is checking out with this item
        </div>
      ) : product.status === "sold" ? (
        <div
          role="status"
          className="mt-4 rounded-[4px] border border-line-strong bg-surface-muted px-3.5 py-2.5 text-sm font-medium text-ink"
        >
          This item has been sold
        </div>
      ) : null}

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
        {product.size_label ? (
          <div>
            <dt className="text-xs text-ink-subtle">Size</dt>
            <dd className="mt-0.5 font-medium text-ink">{product.size_label}</dd>
          </div>
        ) : null}
        {product.colour ? (
          <div>
            <dt className="text-xs text-ink-subtle">Colour</dt>
            <dd className="mt-0.5 flex items-center gap-2 font-medium capitalize text-ink">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full border border-line-strong"
                style={{ backgroundColor: getColourSwatchHex(product.colour) }}
              />
              {product.colour}
            </dd>
          </div>
        ) : null}
        {product.category ? (
          <div>
            <dt className="text-xs text-ink-subtle">Category</dt>
            <dd className="mt-0.5 font-medium text-ink">
              <Link
                href={`/explore?category=${encodeURIComponent(product.category.slug)}`}
                className="hover:text-sage hover:underline underline-offset-4"
              >
                {product.category.name}
              </Link>
            </dd>
          </div>
        ) : null}
        {product.city ? (
          <div>
            <dt className="text-xs text-ink-subtle">Location</dt>
            <dd className="mt-0.5 flex items-center gap-1 font-medium text-ink">
              <MapPin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              Ships from {product.city}
            </dd>
          </div>
        ) : null}
      </dl>

      {product.is_owner ? (
        <div className="mt-6 space-y-3 border-t border-line pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Eye className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              {product.owner?.view_count ?? 0}{" "}
              {(product.owner?.view_count ?? 0) === 1 ? "view" : "views"}
            </span>
            <span>
              {wishlistCount} {wishlistCount === 1 ? "save" : "saves"}
            </span>
          </div>

          {product.status === "active" || product.status === "draft" ? (
            <Link
              href={`/sell/${product.id}`}
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "w-full",
              })}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit listing
            </Link>
          ) : (
            <p className="text-xs text-ink-muted">
              This listing is {product.status} and cannot be edited right now.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-2.5 border-t border-line pt-5">
          <div className="flex gap-2.5">
            <Button
              variant="primary"
              size="lg"
              disabled={!isActive}
              onClick={onBuyNow}
              className="flex-1"
            >
              Buy now
            </Button>
            <Button
              variant="secondary"
              size="lg"
              disabled={!isActive}
              loading={addingToBag}
              onClick={onAddToBag}
              className="flex-1"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Add to bag
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={onToggleWishlist}
              disabled={wishlistPending}
              aria-pressed={isWishlisted}
              aria-label={
                isWishlisted ? "Remove from wishlist" : "Save to wishlist"
              }
              className={cn(
                "px-3.5 tabular-nums",
                isWishlisted && "border-danger/40 text-danger",
              )}
            >
              <Heart
                className={cn("h-4 w-4", isWishlisted && "fill-current")}
                strokeWidth={1.75}
              />
              <span className="text-xs">{wishlistCount}</span>
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={!isActive}
              onClick={onOpenOffer}
            >
              <Tag className="h-4 w-4" aria-hidden="true" />
              Make an offer
            </Button>
            <Button variant="secondary" size="md" onClick={onOpenQuestion}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Ask a question
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
