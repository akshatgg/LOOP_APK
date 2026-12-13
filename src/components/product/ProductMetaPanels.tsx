import Link from "next/link";
import { ShieldCheck, Star, Truck } from "lucide-react";
import { formatINR, formatMonthYear } from "@/lib/format";
import type { DeliveryOut, SellerPanelOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

export function SellerPanel({ seller }: { seller: SellerPanelOut }) {
  const initial = seller.display_name.trim().slice(0, 1).toUpperCase() || "L";
  const hasRating = seller.rating_avg !== null && seller.rating_count > 0;

  return (
    <section
      aria-label="Seller information"
      className="rounded-[8px] border border-line bg-surface p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/members/${seller.id}`}
          className="group flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
        >
          {seller.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={seller.avatar_url}
              alt={seller.display_name}
              className="h-12 w-12 shrink-0 rounded-full border border-line object-cover"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-muted font-serif text-lg text-ink">
              {initial}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium text-ink group-hover:text-sage">
              {seller.display_name}
            </p>
            <p className="text-xs text-ink-muted">
              {[
                seller.city,
                `Member since ${formatMonthYear(seller.member_since)}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </Link>

        {seller.phone_verified ? (
          <Badge variant="sage" className="shrink-0">
            Phone verified
          </Badge>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3.5 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1 font-medium text-ink">
          <Star
            className="h-3.5 w-3.5 text-ink"
            fill={hasRating ? "currentColor" : "none"}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {hasRating && seller.rating_avg !== null
            ? `${seller.rating_avg.toFixed(1)} · ${seller.rating_count} ${
                seller.rating_count === 1 ? "review" : "reviews"
              }`
            : "No reviews yet"}
        </span>

        <span>
          {seller.completed_sales}{" "}
          {seller.completed_sales === 1 ? "completed sale" : "completed sales"}
        </span>

        {seller.response_rate !== null ? (
          <span>Usually replies within 24 h · {seller.response_rate}%</span>
        ) : null}
      </div>
    </section>
  );
}

export function DeliveryProtection({ delivery }: { delivery: DeliveryOut }) {
  return (
    <section
      aria-label="Delivery and buyer protection"
      className="space-y-4 rounded-[8px] border border-line bg-surface p-5"
    >
      <div className="flex items-start gap-3">
        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-1 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-medium text-ink">
              Flat {formatINR(delivery.shipping_fee_paise)} shipping
            </span>
            <span className="text-xs text-ink-muted">Flat platform rate</span>
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">
            {delivery.note}
          </p>
          {delivery.simulated ? (
            <p className="text-xs text-ink-subtle">
              Shipping is simulated in this preview — no courier is booked.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-start gap-3 border-t border-line pt-4">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-sage-hover"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 space-y-1.5 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-medium text-ink">Buyer protection fee</span>
            <span className="text-xs font-medium tabular-nums text-ink">
              {formatINR(delivery.protection_fee_paise)}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">
            Buyer protection: if the item arrives materially different from the
            listing, with undisclosed damage, or doesn&apos;t arrive, report it
            within 48 hours of delivery. LOOP reviews evidence from both sides
            before deciding. Payments are made through LOOP checkout — never pay
            a seller directly.
          </p>
          <Link
            href="/buyer-protection"
            className="inline-block text-xs font-medium text-ink underline underline-offset-4 hover:text-sage"
          >
            Learn about buyer protection
          </Link>
        </div>
      </div>
    </section>
  );
}
