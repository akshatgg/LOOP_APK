"use client";

import Link from "next/link";
import { formatINR } from "@/lib/format";
import type { ProductDetailOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";

export interface ProductMobileBarProps {
  product: ProductDetailOut;
  addingToBag: boolean;
  onAddToBag: () => void;
  onBuyNow: () => void;
}

export function ProductMobileBar({
  product,
  addingToBag,
  onAddToBag,
  onBuyNow,
}: ProductMobileBarProps) {
  const isActive = product.status === "active";

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold tabular-nums text-ink">
            {product.price_paise !== null ? formatINR(product.price_paise) : "—"}
          </p>
          {product.size_label ? (
            <p className="truncate text-xs text-ink-muted">
              Size {product.size_label}
            </p>
          ) : null}
        </div>

        {product.is_owner ? (
          product.status === "active" || product.status === "draft" ? (
            <Link
              href={`/sell/${product.id}`}
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              Edit listing
            </Link>
          ) : (
            <Badge variant="neutral" className="capitalize">
              {product.status}
            </Badge>
          )
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              disabled={!isActive}
              loading={addingToBag}
              onClick={onAddToBag}
            >
              Add to bag
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={!isActive}
              onClick={onBuyNow}
            >
              Buy now
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
