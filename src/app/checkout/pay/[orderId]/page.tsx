import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { PayOrderClient } from "@/components/checkout/PayOrderClient";

export const metadata: Metadata = {
  title: "Simulated payment",
};

function PayFallback() {
  return (
    <Container className="max-w-2xl py-10">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-6 h-72 w-full rounded-[8px]" />
    </Container>
  );
}

async function PayOrderContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <PayOrderClient orderId={orderId} />;
}

export default function PayOrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <Suspense fallback={<PayFallback />}>
      <PayOrderContent params={params} />
    </Suspense>
  );
}
