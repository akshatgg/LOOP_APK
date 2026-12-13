import Link from "next/link";
import { formatDate, formatINR } from "@/lib/format";
import type { OrderSummaryOut } from "@/lib/types";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { ProductImage } from "@/components/product/ProductImage";

export function orderStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "completed":
    case "delivered":
      return "sage";
    case "cancelled":
      return "danger";
    case "pending_payment":
    case "placed":
      return "warning";
    default:
      return "neutral";
  }
}

export function OrderSummaryRow({
  order,
  basePath,
}: {
  order: OrderSummaryOut;
  basePath: string;
}) {
  const firstItem = order.items[0];
  const extraCount = Math.max(0, order.items.length - 1);
  const titleText = firstItem
    ? `${firstItem.title}${extraCount > 0 ? ` + ${extraCount} more` : ""}`
    : `Order ${order.order_number}`;

  return (
    <li>
      <Link
        href={`${basePath}/${order.id}`}
        className="flex items-center gap-4 rounded-[8px] border border-line bg-surface p-4 transition-colors duration-150 hover:border-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
      >
        <div className="w-16 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted sm:w-20">
          <ProductImage
            src={firstItem?.image_url}
            alt={titleText}
            aspectClassName="aspect-[4/5]"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">
              {order.order_number}
            </span>
            <Badge variant={orderStatusVariant(order.status)}>
              {order.status_label}
            </Badge>
            {order.needs_action ? (
              <Badge variant="warning">Action needed</Badge>
            ) : null}
            {order.is_sample ? <Badge variant="outline">Sample</Badge> : null}
          </div>

          <p className="mt-1.5 line-clamp-1 text-sm font-medium text-ink sm:text-base">
            {titleText}
          </p>

          <p className="mt-1 text-xs text-ink-muted">
            {order.role === "seller" ? "Buyer" : "Seller"}:{" "}
            {order.counterpart.display_name}
            {order.counterpart.city ? ` (${order.counterpart.city})` : ""} ·{" "}
            {formatDate(order.placed_at ?? order.created_at)}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold tabular-nums text-ink sm:text-base">
            {formatINR(order.total_paise)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">View details</p>
        </div>
      </Link>
    </li>
  );
}
