import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { SellWizardClient } from "@/components/sell/SellWizardClient";

export const metadata: Metadata = {
  title: "Listing editor",
};

function WizardFallback() {
  return (
    <Container className="max-w-3xl py-8">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="mt-3 h-2 w-full" />
      <Skeleton className="mt-8 h-96 w-full rounded-[8px]" />
    </Container>
  );
}

async function SellWizardContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SellWizardClient productId={id} />;
}

export default function SellWizardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<WizardFallback />}>
      <SellWizardContent params={params} />
    </Suspense>
  );
}
