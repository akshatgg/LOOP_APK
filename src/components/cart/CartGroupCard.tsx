"use client";

import { useState } from "react";
import Link from "next/link";
import { Info, ShieldCheck, Trash2, Truck } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import type { CartGroup } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";

export interface CartGroupCardProps {
  group: CartGroup;
  removingProductId: string | null;
  onRemoveItem: (productId: string) => void;
}

export function CartGroupCard({
  group,
  removingProductId,
  onRemoveItem,
}: CartGroupCardProps) {
  const [protectionOpen, setProtectionOpen] = useState(false);
  const hasAvailable = group.available_product_ids.length > 0;
  const checkoutHref = `/checkout?items=${encodeURIComponent(group.available_product_ids.join(","))}`;

  return (
    <section
      aria-label={`Parcel from ${group.seller.display_name}`}
      className="rounded-[8px] border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-background/50 px-5 py-3.5">
        <div className="flex items-center gap-2 text-sm text-ink">
          <Truck className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <span>
            Ships from{" "}
            <Link
              href={`/members/${group.seller.id}`}
              className="font-medium underline underline-offset-4 hover:text-sage"
            >
              {group.seller.display_name}
            </Link>
            {group.seller.city ? ` in ${group.seller.city}` : ""} — one parcel
          </span>
        </div>
        {group.seller.is_sample ? <Badge variant="outline">Sample</Badge> : null}
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-12">
        <ul className="divide-y divide-line lg:col-span-7">
          {group.items.map(({ product, available }) => {
            const removing = removingProductId === product.id;
            return (
              <li
                key={product.id}
                className={cn(
                  "flex gap-4 py-4 first:pt-0 last:pb-0",
                  !available && "opacity-60",
                )}
              >
                <Link
                  href={`/items/${product.id}`}
                  className="w-20 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted"
                >
                  <ProductImage
                    src={product.image_url}
                    alt={product.title}
                    aspectClassName="aspect-[4/5]"
                  />
                </Link>

                <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/items/${product.id}`}
                        className="line-clamp-2 text-sm font-medium text-ink hover:text-sage"
                      >
                        {product.title}
                      </Link>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                        {formatINR(product.price_paise)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-ink-muted">
                      {[
                        product.brand_name,
                        product.size_label ? `Size ${product.size_label}` : null,
                        product.condition_label,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>

                    {!available ? (
                      <div className="mt-2">
                        <Badge variant="danger">No longer available</Badge>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      loading={removing}
                      disabled={removing}
                      onClick={() => onRemoveItem(product.id)}
                      className="min-h-9 px-2.5 text-xs text-ink-muted hover:text-danger"
                    >
                      {!removing ? (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                      Remove
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="lg:col-span-5 lg:border-l lg:border-line lg:pl-6">
          <div className="space-y-3 rounded-[8px] border border-line bg-background/50 p-4">
            <h3 className="font-serif text-lg font-normal text-ink">
              Parcel summary
            </h3>

            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">
                  Items ({group.available_product_ids.length})
                </dt>
                <dd className="tabular-nums text-ink">
                  {formatINR(group.items_total_paise)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-muted">Flat shipping</dt>
                <dd className="tabular-nums text-ink">
                  {formatINR(group.shipping_fee_paise)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-ink-muted">
                  <span>Buyer protection</span>
                  <button
                    type="button"
                    onClick={() => setProtectionOpen((prev) => !prev)}
                    aria-expanded={protectionOpen}
                    aria-label="What buyer protection covers"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-ink-subtle hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </dt>
                <dd className="tabular-nums text-ink">
                  {formatINR(group.protection_fee_paise)}
                </dd>
              </div>

              {protectionOpen ? (
                <div className="rounded-[4px] border border-line bg-surface p-3 text-xs leading-relaxed text-ink-muted">
                  <div className="flex items-start gap-2">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-sage-hover"
                      aria-hidden="true"
                    />
                    <p>
                      Covers your order for 48 hours after delivery if an item
                      is materially different, has undisclosed damage, or never
                      arrives. LOOP reviews evidence from both sides before
                      deciding.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5 font-semibold text-ink">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatINR(group.total_paise)}</dd>
              </div>
            </dl>

            {hasAvailable ? (
              <Link
                href={checkoutHref}
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                Check out with {group.seller.display_name}
              </Link>
            ) : (
              <Button variant="secondary" disabled className="w-full">
                No available items to check out
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
