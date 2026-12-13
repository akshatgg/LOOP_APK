"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { getWishlist } from "@/lib/api/wishlist";
import { useAuth } from "@/lib/auth";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/product/ProductCardSkeleton";

export function WishlistClient() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: items = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["wishlist", user?.id],
    queryFn: ({ signal }) => getWishlist(signal),
    enabled: Boolean(user),
  });

  const handleWishlistChange = (productId: string, wishlisted: boolean) => {
    if (!wishlisted) {
      queryClient.setQueryData<ProductCardType[]>(
        ["wishlist", user?.id],
        (prev) => (prev ? prev.filter((item) => item.id !== productId) : prev),
      );
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["collections"] });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            Wishlist
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Pieces you saved from LOOP wardrobes.
          </p>
        </div>
        {items.length > 0 ? (
          <p className="text-xs font-medium text-ink-muted tabular-nums">
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </p>
        ) : null}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : isError ? (
        <div className="space-y-4">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load your wishlist."
          />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No saved pieces yet"
          description="Save pieces while browsing to compare measurements and prices later."
          icon={<Heart className="h-5 w-5" />}
          action={
            <Link
              href="/explore"
              className={buttonClasses({ variant: "primary" })}
            >
              Explore fashion
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onWishlistChange={(id, wishlisted) =>
                handleWishlistChange(id, wishlisted)
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
