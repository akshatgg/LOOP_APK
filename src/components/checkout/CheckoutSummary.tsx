"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ShieldCheck, Tag } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { QuoteOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";

export interface CheckoutSummaryProps {
  quote: QuoteOut;
  canPlaceOrder: boolean;
  placingOrder: boolean;
  onPlaceOrder: () => void;
}

export function CheckoutSummary({
  quote,
  canPlaceOrder,
  placingOrder,
  onPlaceOrder,
}: CheckoutSummaryProps) {
  const [protectionExpanded, setProtectionExpanded] = useState(false);

  return (
    <aside
      aria-label="Order summary"
      className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-normal text-ink">
          Order summary
        </h2>
        {quote.offer_applied ? (
          <Badge variant="sage">
            <Tag className="mr-1 h-3 w-3" aria-hidden="true" />
            Offer price applied
          </Badge>
        ) : null}
      </div>

      <p className="mt-1 text-xs text-ink-muted">
        Parcel from {quote.seller.display_name}
        {quote.seller.city ? ` · ${quote.seller.city}` : ""}
      </p>

      <ul className="mt-4 divide-y divide-line border-y border-line">
        {quote.items.map((item) => (
          <li key={item.product_id} className="flex items-center gap-3 py-3">
            <div className="w-14 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted">
              <ProductImage
                src={item.image_url}
                alt={item.title}
                aspectClassName="aspect-[4/5]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-ink">
                {item.title}
              </p>
              {item.size_label ? (
                <p className="mt-0.5 text-xs text-ink-muted">
                  Size {item.size_label}
                </p>
              ) : null}
            </div>
            <span className="shrink-0 text-sm font-medium tabular-nums text-ink">
              {formatINR(item.price_paise)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-ink-muted">
            {quote.items.length === 1
              ? "Item"
              : `Items (${quote.items.length})`}
          </dt>
          <dd className="tabular-nums text-ink">
            {formatINR(quote.items_total_paise)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-ink-muted">Flat shipping</dt>
          <dd className="tabular-nums text-ink">
            {formatINR(quote.shipping_fee_paise)}
          </dd>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <dt>
              <button
                type="button"
                onClick={() => setProtectionExpanded((prev) => !prev)}
                aria-expanded={protectionExpanded}
                className="inline-flex items-center gap-1 text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                <span>Buyer protection</span>
                {protectionExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </dt>
            <dd className="tabular-nums text-ink">
              {formatINR(quote.protection_fee_paise)}
            </dd>
          </div>

          {protectionExpanded ? (
            <div className="mt-2 rounded-[4px] border border-line bg-background/70 p-3 text-xs leading-relaxed text-ink-muted">
              <div className="flex items-start gap-2">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-sage-hover"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-medium text-ink">
                    48-hour delivery protection window
                  </p>
                  <p>
                    Covers items that arrive materially different from the
                    listing, with undisclosed damage, wrong items, or orders that
                    never arrive. LOOP reviews evidence from both buyer and
                    seller before deciding on a refund.
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-3 text-base font-semibold text-ink">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatINR(quote.total_paise)}</dd>
        </div>
      </dl>

      <div className="mt-5 hidden md:block">
        <Button
          variant="primary"
          size="lg"
          loading={placingOrder}
          disabled={!canPlaceOrder || placingOrder}
          onClick={onPlaceOrder}
          className="w-full"
        >
          Place order
        </Button>
      </div>

      {quote.payments_simulated ? (
        <p className="mt-3 text-xs leading-relaxed text-ink-subtle">
          Preview checkout: the next step opens LOOP&apos;s simulated payment
          screen. No real money is charged.
        </p>
      ) : null}
    </aside>
  );
}
