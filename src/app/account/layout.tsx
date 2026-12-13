import { Suspense, type ReactNode } from "react";
import { AccountShell } from "@/components/account/AccountShell";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

function AccountLayoutFallback() {
  return (
    <Container className="py-8 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="hidden space-y-2 lg:block">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-full rounded-[4px]" />
          ))}
        </div>
        <div className="space-y-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-40 w-full rounded-[8px]" />
        </div>
      </div>
    </Container>
  );
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AccountLayoutFallback />}>
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}
