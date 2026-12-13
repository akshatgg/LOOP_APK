import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCardSkeleton } from "@/components/product/ProductCardSkeleton";
import { ExploreClient } from "@/components/explore/ExploreClient";

export const metadata: Metadata = {
  title: "Explore pre-loved fashion",
  description:
    "Browse pre-loved clothes, shoes, and accessories from wardrobes across India.",
};

function ExploreFallback() {
  return (
    <Container className="py-6 sm:py-10">
      <div className="space-y-4 border-b border-line pb-6">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-11 w-full max-w-xl" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 sm:gap-x-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </Container>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<ExploreFallback />}>
      <ExploreClient />
    </Suspense>
  );
}
