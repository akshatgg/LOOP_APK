import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

function AdminLayoutFallback() {
  return (
    <Container className="py-10">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="mt-6 h-48 w-full rounded-[8px]" />
    </Container>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminLayoutFallback />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
