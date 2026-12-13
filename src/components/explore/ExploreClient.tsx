"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { getMeta } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import { getProducts } from "@/lib/api/products";
import {
  DEFAULT_EXPLORE_FILTERS,
  filtersToApiQuery,
  getActiveFilterChips,
  parseExploreFilters,
  serializeExploreFilters,
  SORT_OPTIONS,
  type ExploreFilters,
} from "@/lib/explore-params";
import type { ProductSort } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { ExploreFiltersPanel } from "./ExploreFiltersPanel";
import { ExploreResults } from "./ExploreResults";

const PAGE_SIZE = 24;

export function ExploreClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => parseExploreFilters(searchParams),
    [searchParams],
  );

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<ExploreFilters>(filters);

  const pushFilters = useCallback(
    (next: ExploreFilters) => {
      const qs = serializeExploreFilters(next);
      router.push(qs ? `/explore?${qs}` : "/explore", { scroll: false });
    },
    [router],
  );

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: async () => {
      try {
        return await getMeta();
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  });

  const serializedFilterKey = useMemo(
    () => serializeExploreFilters(filters),
    [filters],
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["products", "explore", serializedFilterKey],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getProducts(filtersToApiQuery(filters, pageParam, PAGE_SIZE), signal),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.page_size;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
  });

  const products = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const total = data?.pages[0]?.total ?? 0;
  const activeChips = useMemo(
    () => getActiveFilterChips(filters, meta),
    [filters, meta],
  );

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const q = String(formData.get("q") ?? "");
    pushFilters({ ...filters, q });
  };

  const openMobileFilters = () => {
    setDraftFilters(filters);
    setMobileFiltersOpen(true);
  };

  const clearAllFilters = () => {
    pushFilters({ ...DEFAULT_EXPLORE_FILTERS, sort: filters.sort });
  };

  const errorMessage =
    error instanceof ApiError
      ? error.detail
      : "We could not load listings right now.";

  return (
    <Container className="py-6 sm:py-10">
      <div className="border-b border-line pb-6">
        <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink sm:text-4xl">
          Explore pre-loved fashion
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Filter by garment size, condition, price in INR, and city.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <form
            key={filters.q}
            onSubmit={handleSearchSubmit}
            className="flex flex-1 gap-2"
            role="search"
          >
            <div className="relative flex-1">
              <label htmlFor="explore-search" className="sr-only">
                Search listings
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              />
              <Input
                id="explore-search"
                name="q"
                type="search"
                defaultValue={filters.q}
                placeholder="Search item, brand, fabric..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </form>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={openMobileFilters}
              className="lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>
                Filters
                {activeChips.length > 0 ? ` (${activeChips.length})` : ""}
              </span>
            </Button>

            <div className="min-w-48 flex-1 sm:flex-initial">
              <label htmlFor="explore-sort" className="sr-only">
                Sort listings
              </label>
              <Select
                id="explore-sort"
                value={filters.sort}
                onChange={(e) =>
                  pushFilters({
                    ...filters,
                    sort: e.target.value as ProductSort,
                  })
                }
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        {activeChips.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => pushFilters(chip.onRemove(filters))}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-line-strong bg-surface px-3 py-1 text-xs font-medium text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-9 px-2 text-xs font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Clear all
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <aside aria-label="Filters" className="hidden lg:col-span-3 lg:block">
          <div className="rounded-[8px] border border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-lg font-normal text-ink">
                Filters
              </h2>
              {activeChips.length > 0 ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
                >
                  Clear all
                </button>
              ) : null}
            </div>
            <ExploreFiltersPanel
              filters={filters}
              meta={meta}
              onChange={pushFilters}
            />
          </div>
        </aside>

        <ExploreResults
          products={products}
          total={total}
          isLoading={isLoading}
          isError={isError}
          errorMessage={errorMessage}
          hasNextPage={Boolean(hasNextPage)}
          isFetchingNextPage={isFetchingNextPage}
          onRetry={() => void refetch()}
          onClearFilters={clearAllFilters}
          onLoadMore={() => void fetchNextPage()}
        />
      </div>

      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filters"
        footer={
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() =>
                setDraftFilters({
                  ...DEFAULT_EXPLORE_FILTERS,
                  sort: draftFilters.sort,
                })
              }
            >
              Reset
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => {
                setMobileFiltersOpen(false);
                pushFilters(draftFilters);
              }}
            >
              Apply
            </Button>
          </div>
        }
      >
        <ExploreFiltersPanel
          filters={draftFilters}
          meta={meta}
          onChange={setDraftFilters}
        />
      </Modal>
    </Container>
  );
}
