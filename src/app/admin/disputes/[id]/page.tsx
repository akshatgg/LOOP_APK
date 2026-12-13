import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminDisputeDetailClient } from "@/components/admin/AdminDisputeDetailClient";

export const metadata: Metadata = {
  title: "Dispute review · Admin",
};

async function AdminDisputeContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminDisputeDetailClient disputeId={id} />;
}

export default function AdminDisputeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-[8px]" />}>
      <AdminDisputeContent params={params} />
    </Suspense>
  );
}
