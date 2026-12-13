import Link from "next/link";
import { MapPin } from "lucide-react";
import { formatDateTime, formatINR } from "@/lib/format";
import type { OrderOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";

function formatPaymentMethod(method: string): string {
  switch (method) {
    case "upi":
      return "UPI";
    case "card":
      return "Card";
    case "netbanking":
      return "Net banking";
    default:
      return method;
  }
}

export function OrderItemsPanel({ order }: { order: OrderOut }) {
  return (
    <section
      aria-label="Items in this order"
      className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <h2 className="font-serif text-xl font-normal text-ink">Items</h2>
      <ul className="mt-4 divide-y divide-line">
        {order.items.map((item) => (
          <li
            key={item.product_id}
            className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
          >
            <Link
              href={`/items/${item.product_id}`}
              className="w-16 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted"
            >
              <ProductImage
                src={item.image_url}
                alt={item.title}
                aspectClassName="aspect-[4/5]"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                href={`/items/${item.product_id}`}
                className="line-clamp-2 text-sm font-medium text-ink hover:text-sage"
              >
                {item.title}
              </Link>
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

      <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-ink-muted">Items</dt>
          <dd className="tabular-nums text-ink">
            {formatINR(order.items_total_paise)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-ink-muted">Flat shipping</dt>
          <dd className="tabular-nums text-ink">
            {formatINR(order.shipping_fee_paise)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-ink-muted">Buyer protection</dt>
          <dd className="tabular-nums text-ink">
            {formatINR(order.protection_fee_paise)}
          </dd>
        </div>
        <div className="flex justify-between gap-2 border-t border-line pt-2.5 text-base font-semibold text-ink">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatINR(order.total_paise)}</dd>
        </div>
      </dl>
    </section>
  );
}

export function OrderDeliveryPaymentCards({ order }: { order: OrderOut }) {
  return (
    <>
      <section
        aria-label="Delivery details"
        className="rounded-[8px] border border-line bg-surface p-5"
      >
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h2 className="font-serif text-xl font-normal text-ink">Delivery</h2>
        </div>

        <div className="mt-3 space-y-1 text-sm text-ink">
          {order.delivery.full_name ? (
            <p className="font-medium">{order.delivery.full_name}</p>
          ) : null}

          {order.role === "seller" ? (
            <>
              <p className="text-ink-muted">
                {[
                  order.delivery.city,
                  order.delivery.state,
                  order.delivery.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="pt-2 text-xs text-ink-subtle">
                The courier receives the full address.
              </p>
            </>
          ) : (
            <>
              {order.delivery.line1 ? (
                <p className="text-ink-muted">{order.delivery.line1}</p>
              ) : null}
              {order.delivery.line2 ? (
                <p className="text-ink-muted">{order.delivery.line2}</p>
              ) : null}
              {order.delivery.landmark ? (
                <p className="text-ink-muted">
                  Landmark: {order.delivery.landmark}
                </p>
              ) : null}
              <p className="text-ink-muted">
                {[
                  order.delivery.city,
                  order.delivery.state,
                  order.delivery.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {order.delivery.phone ? (
                <p className="pt-1 text-xs text-ink-subtle">
                  {order.delivery.phone}
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>

      {order.payment ? (
        <section
          aria-label="Payment summary"
          className="rounded-[8px] border border-line bg-surface p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-normal text-ink">Payment</h2>
            {order.payment.is_simulated ? (
              <Badge variant="outline">Simulated</Badge>
            ) : null}
          </div>

          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">Method</dt>
              <dd className="font-medium text-ink">
                {formatPaymentMethod(order.payment.method)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">Status</dt>
              <dd className="capitalize text-ink">
                {order.payment.status.replaceAll("_", " ")}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-muted">Amount</dt>
              <dd className="tabular-nums text-ink">
                {formatINR(order.payment.amount_paise)}
              </dd>
            </div>
            {order.payment.refunded_paise > 0 ? (
              <div className="flex justify-between gap-2 border-t border-line pt-2 text-sage-hover">
                <dt>Refunded</dt>
                <dd className="font-semibold tabular-nums">
                  {formatINR(order.payment.refunded_paise)}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>
      ) : null}
    </>
  );
}

export interface OrderActionsPanelProps {
  order: OrderOut;
  mobile?: boolean;
  anyPending: boolean;
  confirmPending: boolean;
  readyPending: boolean;
  courierPending: boolean;
  completePending: boolean;
  onConfirm: () => void;
  onMarkReady: () => void;
  onSimulateCourier: () => void;
  onComplete: () => void;
  onOpenReview: () => void;
  onOpenCancel: (mode: "buyer" | "seller") => void;
}

export function OrderActionsGroup({
  order,
  mobile = false,
  anyPending,
  confirmPending,
  readyPending,
  courierPending,
  completePending,
  onConfirm,
  onMarkReady,
  onSimulateCourier,
  onComplete,
  onOpenReview,
  onOpenCancel,
}: OrderActionsPanelProps) {
  const actions = new Set(order.actions);
  if (actions.size === 0) return null;

  return (
    <div className={mobile ? "flex flex-wrap gap-2" : "flex flex-col gap-2.5"}>
      {actions.has("pay") ? (
        <Link
          href={`/checkout/pay/${order.id}${order.payment ? `?payment=${encodeURIComponent(order.payment.id)}` : ""}`}
          className={buttonClasses({
            variant: "primary",
            size: mobile ? "sm" : "md",
            className: mobile ? "flex-1" : "w-full",
          })}
        >
          Complete simulated payment
        </Link>
      ) : null}

      {actions.has("confirm") ? (
        <Button
          variant="primary"
          size={mobile ? "sm" : "md"}
          loading={confirmPending}
          disabled={anyPending}
          onClick={onConfirm}
          className={mobile ? "flex-1" : "w-full"}
        >
          Confirm order
        </Button>
      ) : null}

      {actions.has("mark_ready") ? (
        <Button
          variant="primary"
          size={mobile ? "sm" : "md"}
          loading={readyPending}
          disabled={anyPending}
          onClick={onMarkReady}
          className={mobile ? "flex-1" : "w-full"}
        >
          Packed — ready for pickup
        </Button>
      ) : null}

      {actions.has("complete") ? (
        <Button
          variant="primary"
          size={mobile ? "sm" : "md"}
          loading={completePending}
          disabled={anyPending}
          onClick={onComplete}
          className={mobile ? "flex-1" : "w-full"}
        >
          Everything&apos;s fine — complete order
        </Button>
      ) : null}

      {actions.has("review") ? (
        <Button
          variant="secondary"
          size={mobile ? "sm" : "md"}
          disabled={anyPending}
          onClick={onOpenReview}
          className={mobile ? "" : "w-full"}
        >
          Leave a review
        </Button>
      ) : null}

      {actions.has("simulate_courier") ? (
        <div className={mobile ? "" : "space-y-1"}>
          <Button
            variant="secondary"
            size={mobile ? "sm" : "md"}
            loading={courierPending}
            disabled={anyPending}
            onClick={onSimulateCourier}
            className={mobile ? "" : "w-full"}
          >
            Simulate courier update
          </Button>
          {!mobile ? (
            <p className="text-xs text-ink-subtle">
              Preview only — moves the parcel one step
            </p>
          ) : null}
        </div>
      ) : null}

      {actions.has("open_dispute") ? (
        <Link
          href={`/disputes/new?order=${encodeURIComponent(order.id)}`}
          className={buttonClasses({
            variant: "secondary",
            size: mobile ? "sm" : "md",
            className: mobile ? "" : "w-full",
          })}
        >
          Report a problem
        </Link>
      ) : null}

      {actions.has("cancel") ? (
        <Button
          variant="ghost"
          size={mobile ? "sm" : "md"}
          disabled={anyPending}
          onClick={() => onOpenCancel("buyer")}
          className={
            mobile
              ? "text-danger hover:bg-danger/10"
              : "w-full text-danger hover:bg-danger/10"
          }
        >
          Cancel order
        </Button>
      ) : null}

      {actions.has("seller_cancel") ? (
        <Button
          variant="ghost"
          size={mobile ? "sm" : "md"}
          disabled={anyPending}
          onClick={() => onOpenCancel("seller")}
          className={
            mobile
              ? "text-danger hover:bg-danger/10"
              : "w-full text-danger hover:bg-danger/10"
          }
        >
          Cancel order
        </Button>
      ) : null}
    </div>
  );
}

export function OrderReviewNotice({ order }: { order: OrderOut }) {
  if (!order.review) return null;
  return (
    <p className="text-xs text-ink-muted">
      Reviewed {formatDateTime(order.review.created_at)}
    </p>
  );
}
