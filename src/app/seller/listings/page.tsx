import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { SellerListingsClient } from "@/components/seller/SellerListingsClient";

export const metadata: Metadata = {
  title: "My listings",
};

function ListingsFallback() {
  return (
    <Container className="py-10">
      <Skeleton className="h-10 w-56" />
      <Skeleton className="mt-6 h-12 w-full" />
      <div className="mt-4 space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-[8px]" />
        ))}
      </div>
    </Container>
  );
}

export default function SellerListingsPage() {
  return (
    <Suspense fallback={<ListingsFallback />}>
      <SellerListingsClient />
    </Suspense>
  );
}
