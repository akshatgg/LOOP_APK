import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export const metadata: Metadata = {
  title: "Users · Admin",
};

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-[6px]" />}>
      <AdminUsersClient />
    </Suspense>
  );
}
