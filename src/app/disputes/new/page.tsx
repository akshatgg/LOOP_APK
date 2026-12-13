import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { NewDisputeClient } from "@/components/disputes/NewDisputeClient";

export const metadata: Metadata = {
  title: "Report a problem",
};

function DisputeFallback() {
  return (
    <Container className="max-w-2xl py-10">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-6 h-80 w-full rounded-[8px]" />
    </Container>
  );
}

export default function NewDisputePage() {
  return (
    <Suspense fallback={<DisputeFallback />}>
      <NewDisputeClient />
    </Suspense>
  );
}
