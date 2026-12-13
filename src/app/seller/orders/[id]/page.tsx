import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { OrderDetailClient } from "@/components/orders/OrderDetailClient";

export const metadata: Metadata = {
  title: "Seller order details",
};

function OrderDetailFallback() {
  return (
    <Container className="py-10">
      <Skeleton className="h-9 w-56" />
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-96 rounded-[8px] lg:col-span-7" />
        <Skeleton className="h-80 rounded-[8px] lg:col-span-5" />
      </div>
    </Container>
  );
}

async function SellerOrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailClient orderId={id} viewAsSeller />;
}

export default function SellerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<OrderDetailFallback />}>
      <SellerOrderDetailContent params={params} />
    </Suspense>
  );
}
