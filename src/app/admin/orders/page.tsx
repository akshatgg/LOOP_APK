import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export const metadata: Metadata = {
  title: "Orders · Admin",
};

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-[6px]" />}>
      <AdminOrdersClient />
    </Suspense>
  );
}
