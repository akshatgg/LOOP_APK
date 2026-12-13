import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { DisputeDetailClient } from "@/components/disputes/DisputeDetailClient";

export const metadata: Metadata = {
  title: "Buyer-protection report",
};

function DisputeDetailFallback() {
  return (
    <Container className="max-w-3xl py-10">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-6 h-80 w-full rounded-[8px]" />
    </Container>
  );
}

async function DisputeDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DisputeDetailClient disputeId={id} />;
}

export default function DisputeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DisputeDetailFallback />}>
      <DisputeDetailContent params={params} />
    </Suspense>
  );
}
