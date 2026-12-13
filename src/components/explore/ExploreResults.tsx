import type { ProductCard } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCardSkeleton } from "@/components/product/ProductCardSkeleton";
import { ProductGrid } from "@/components/product/ProductGrid";

export interface ExploreResultsProps {
  products: ProductCard[];
  total: number;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onLoadMore: () => void;
}

export function ExploreResults({
  products,
  total,
  isLoading,
  isError,
  errorMessage,
  hasNextPage,
  isFetchingNextPage,
  onRetry,
  onClearFilters,
  onLoadMore,
}: ExploreResultsProps) {
  return (
    <div className="lg:col-span-9">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-ink-muted">
          {isLoading ? (
            "Loading items..."
          ) : isError ? (
            "Could not load items"
          ) : (
            <>
              <span className="font-medium tabular-nums text-ink">{total}</span>{" "}
              {total === 1 ? "item" : "items"}
            </>
          )}
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 sm:gap-x-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="Something went wrong loading listings"
          description={errorMessage}
          action={
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No items match these filters"
          description="Try removing one or two filters, expanding your price range, or searching with a broader term."
          action={
            <Button variant="secondary" onClick={onClearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <ProductGrid products={products} className="lg:grid-cols-3" />
          {hasNextPage ? (
            <div className="mt-10 flex justify-center">
              <Button
                variant="secondary"
                size="lg"
                loading={isFetchingNextPage}
                onClick={onLoadMore}
              >
                Load more
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
