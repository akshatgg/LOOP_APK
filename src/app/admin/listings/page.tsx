import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminListingsClient } from "@/components/admin/AdminListingsClient";

export const metadata: Metadata = {
  title: "Listings · Admin",
};

export default function AdminListingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-[6px]" />}>
      <AdminListingsClient />
    </Suspense>
  );
}
