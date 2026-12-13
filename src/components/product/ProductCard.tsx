"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Star } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api/client";
import { toggleWishlist } from "@/lib/api/wishlist";
import { cn } from "@/lib/cn";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { useToast } from "@/components/ui/Toast";
import { ProductImage } from "./ProductImage";

export interface ProductCardProps {
  product: ProductCardType;
  onWishlistChange?: (
    productId: string,
    wishlisted: boolean,
    count: number,
  ) => void;
}

interface WishlistOverride {
  baseWishlisted: boolean;
  wishlisted: boolean;
}

export function ProductCard({ product, onWishlistChange }: ProductCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { toast } = useToast();

  const [override, setOverride] = useState<WishlistOverride | null>(null);
  const [pending, setPending] = useState(false);

  const wishlisted =
    override && override.baseWishlisted === product.is_wishlisted
      ? override.wishlisted
      : product.is_wishlisted;

  const handleWishlistClick = async () => {
    if (pending) return;

    if (!user) {
      const search = typeof window !== "undefined" ? window.location.search : "";
      router.push(`/login?next=${encodeURIComponent(`${pathname}${search}`)}`);
      return;
    }

    const nextWishlisted = !wishlisted;
    const prevOverride = override;

    setOverride({
      baseWishlisted: product.is_wishlisted,
      wishlisted: nextWishlisted,
    });
    setPending(true);

    try {
      const result = await toggleWishlist(product.id, nextWishlisted);
      setOverride({
        baseWishlisted: product.is_wishlisted,
        wishlisted: result.wishlisted,
      });
      onWishlistChange?.(product.id, result.wishlisted, result.wishlist_count);
    } catch (err) {
      setOverride(prevOverride);
      if (err instanceof ApiError && err.status === 401) {
        const search =
          typeof window !== "undefined" ? window.location.search : "";
        router.push(
          `/login?next=${encodeURIComponent(`${pathname}${search}`)}`,
        );
        return;
      }
      toast({
        title: "Could not update wishlist",
        description:
          err instanceof ApiError
            ? err.detail
            : "Please try again in a moment.",
        tone: "danger",
      });
    } finally {
      setPending(false);
    }
  };

  const subtitleParts = [product.size_label, product.condition_label].filter(
    Boolean,
  );
  const hasRating =
    product.seller.rating_avg !== null && product.seller.rating_count > 0;
  const sellerInitial =
    product.seller.display_name.trim().slice(0, 1).toUpperCase() || "L";

  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-[8px] border border-line bg-surface-muted">
        <Link
          href={`/items/${product.id}`}
          className="block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage"
        >
          <ProductImage
            src={product.image_url}
            alt={product.title}
            aspectClassName="aspect-[4/5]"
          />
        </Link>

        {product.is_sample ? (
          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10">
            <Badge
              variant="outline"
              className="border-line-strong bg-surface/90 text-[11px] text-ink-muted"
            >
              Sample
            </Badge>
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          className="absolute right-1.5 top-1.5 z-10 flex h-11 w-11 items-center justify-center rounded-[4px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
        >
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-[4px] border border-line bg-surface/90 transition-colors duration-150",
              wishlisted
                ? "border-danger/30 text-danger"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <Heart
              className={cn("h-4 w-4", wishlisted && "fill-current")}
              strokeWidth={1.75}
            />
          </span>
        </button>

        {product.status !== "active" ? (
          <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center bg-ink/40">
            <span className="rounded-[4px] bg-surface px-3 py-1 text-xs font-medium capitalize text-ink">
              {product.status}
            </span>
          </div>
        ) : null}
      </div>

      <Link
        href={`/items/${product.id}`}
        className="mt-2.5 block space-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
      >
        {product.brand_name ? (
          <p className="truncate text-xs text-ink-muted">{product.brand_name}</p>
        ) : null}

        <h3 className="line-clamp-1 text-sm font-medium text-ink transition-colors duration-150 group-hover:text-sage">
          {product.title}
        </h3>

        <Price
          pricePaise={product.price_paise}
          originalPricePaise={product.original_price_paise}
          size="sm"
        />

        {subtitleParts.length > 0 ? (
          <p className="truncate text-xs text-ink-muted">
            {subtitleParts.join(" · ")}
          </p>
        ) : null}

        <div className="flex items-center gap-1.5 pt-0.5 text-xs text-ink-subtle">
          <span
            aria-hidden="true"
            className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-line bg-surface-muted text-[10px] font-semibold text-ink-muted"
          >
            {sellerInitial}
          </span>
          <span className="truncate text-ink-muted">
            {product.seller.display_name}
          </span>
          {product.seller.city ? (
            <span className="truncate">· {product.seller.city}</span>
          ) : null}
          {hasRating ? (
            <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 text-ink">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              <span className="tabular-nums">
                {product.seller.rating_avg!.toFixed(1)}
              </span>
              <span className="text-ink-subtle">
                ({product.seller.rating_count})
              </span>
            </span>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
