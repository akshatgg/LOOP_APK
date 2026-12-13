import Link from "next/link";
import { serverFetch } from "@/lib/api/server";
import type { Collections, Meta } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCardSkeleton } from "@/components/product/ProductCardSkeleton";
import { ProductRail } from "@/components/product/ProductRail";

export function HomeDynamicFallback() {
  return (
    <Container className="space-y-14 py-12 sm:py-16">
      <section className="space-y-5">
        <Skeleton className="h-8 w-52" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-[8px]" />
          ))}
        </div>
      </section>
      <section className="space-y-5">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 sm:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </Container>
  );
}

export async function HomeDynamicSections() {
  const [meta, collections] = await Promise.all([
    serverFetch<Meta>("/meta"),
    serverFetch<Collections>("/products/collections"),
  ]);

  const categories = meta?.categories ?? [];
  const hasCollections = Boolean(
    collections &&
      (collections.recent.length > 0 ||
        collections.premium.length > 0 ||
        collections.under_499.length > 0 ||
        collections.almost_new.length > 0 ||
        collections.essentials.length > 0),
  );

  if (!meta && !collections) {
    return (
      <Container className="py-12">
        <div className="rounded-[8px] border border-line bg-surface px-6 py-8 text-center">
          <p className="font-serif text-xl text-ink">
            Catalogue preview is offline right now
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Once the marketplace API is reachable, live categories and curated
            listings appear here.
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-[4px] border border-line-strong bg-surface px-5 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink"
          >
            Open Explore
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <div className="space-y-14 py-12 sm:space-y-16 sm:py-16">
      {categories.length > 0 ? (
        <section>
          <Container className="space-y-5">
            <SectionHeader
              title="Shop by category"
              href="/explore"
              linkLabel="Browse all"
            />
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 md:grid-cols-3 lg:grid-cols-5">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/explore?category=${encodeURIComponent(category.slug)}`}
                  className="group flex min-h-24 w-44 shrink-0 flex-col justify-between rounded-[8px] border border-line bg-surface p-4 transition-colors duration-150 hover:border-ink-subtle hover:bg-surface-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:w-auto"
                >
                  <span className="font-serif text-lg font-normal tracking-tight text-ink group-hover:text-sage transition-colors duration-150">
                    {category.name}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {category.is_clothing ? "Measured pieces" : "Pre-loved"}
                  </span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {hasCollections && collections ? (
        <Container className="space-y-14 sm:space-y-16">
          <ProductRail
            title="Recently listed"
            subtitle="Fresh from real wardrobes across India"
            href="/explore?sort=newest"
            products={collections.recent}
          />
          <ProductRail
            title="Premium finds"
            subtitle="Better labels with full condition disclosures"
            href="/explore?sort=popular"
            products={collections.premium}
          />
          <ProductRail
            title="Under ₹499"
            subtitle="Everyday pre-loved pieces priced gently"
            href="/explore?max_price=499"
            products={collections.under_499}
          />
          <ProductRail
            title="Almost new"
            subtitle="New with tags and like-new condition"
            href="/explore?condition=new_with_tags&condition=like_new"
            products={collections.almost_new}
          />
          <ProductRail
            title="Wardrobe essentials"
            subtitle="Clean staples built for repeat wear"
            href="/explore?style=minimal"
            products={collections.essentials}
          />
        </Container>
      ) : null}
    </div>
  );
}
