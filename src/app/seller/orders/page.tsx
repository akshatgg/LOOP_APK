import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { OrdersListClient } from "@/components/orders/OrdersListClient";

export const metadata: Metadata = {
  title: "Seller orders",
};

function OrdersFallback() {
  return (
    <Container className="py-10">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="mt-6 h-12 w-full" />
      <div className="mt-4 space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-[8px]" />
        ))}
      </div>
    </Container>
  );
}

export default function SellerOrdersPage() {
  return (
    <Suspense fallback={<OrdersFallback />}>
      <OrdersListClient mode="seller" />
    </Suspense>
  );
}
