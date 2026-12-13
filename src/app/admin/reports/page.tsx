import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminReportsClient } from "@/components/admin/AdminReportsClient";

export const metadata: Metadata = {
  title: "Reports · Admin",
};

export default function AdminReportsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-56 w-full rounded-[6px]" />}>
      <AdminReportsClient />
    </Suspense>
  );
}
