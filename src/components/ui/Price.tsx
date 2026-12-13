import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";

export interface PriceProps {
  pricePaise: number;
  originalPricePaise?: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
} as const;

export function Price({
  pricePaise,
  originalPricePaise,
  size = "sm",
  className,
}: PriceProps) {
  const hasDiscount =
    typeof originalPricePaise === "number" && originalPricePaise > pricePaise;
  const discountPercent = hasDiscount
    ? Math.round(((originalPricePaise - pricePaise) / originalPricePaise) * 100)
    : 0;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-1.5", className)}>
      <span
        className={cn(
          "font-semibold tabular-nums text-ink",
          SIZE_CLASSES[size],
        )}
      >
        {formatINR(pricePaise)}
      </span>
      {hasDiscount ? (
        <>
          <span className="text-xs tabular-nums text-ink-subtle line-through">
            {formatINR(originalPricePaise)}
          </span>
          {discountPercent > 0 ? (
            <span className="text-xs font-medium text-sage">
              {discountPercent}% off
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
