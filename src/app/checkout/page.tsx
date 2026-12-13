import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
};

function CheckoutFallback() {
  return (
    <Container className="py-10">
      <Skeleton className="h-9 w-48" />
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-80 rounded-[8px] lg:col-span-7" />
        <Skeleton className="h-80 rounded-[8px] lg:col-span-5" />
      </div>
    </Container>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutClient />
    </Suspense>
  );
}
