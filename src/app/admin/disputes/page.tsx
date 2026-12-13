import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminDisputesClient } from "@/components/admin/AdminDisputesClient";

export const metadata: Metadata = {
  title: "Disputes · Admin",
};

export default function AdminDisputesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-56 w-full rounded-[6px]" />}>
      <AdminDisputesClient />
    </Suspense>
  );
}
