"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { NotFoundView } from "@/components/shared/NotFoundView";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/users", label: "Users", exact: false },
  { href: "/admin/listings", label: "Listings", exact: false },
  { href: "/admin/orders", label: "Orders", exact: false },
  { href: "/admin/disputes", label: "Disputes", exact: false },
  { href: "/admin/reports", label: "Reports", exact: false },
  { href: "/admin/audit-logs", label: "Audit log", exact: false },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Container className="py-10">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-6 h-48 w-full rounded-[8px]" />
      </Container>
    );
  }

  if (!user || user.role !== "admin") {
    return <NotFoundView />;
  }

  return (
    <div className="pb-12">
      <div className="border-b border-line bg-surface">
        <Container className="pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
              LOOP Admin
            </p>
            <span className="text-xs text-ink-muted">{user.email}</span>
          </div>

          <nav
            aria-label="Admin sections"
            className="mt-2 flex gap-1 overflow-x-auto no-scrollbar"
          >
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "min-h-10 shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
                    active
                      ? "border-ink text-ink"
                      : "border-transparent text-ink-muted hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </Container>
      </div>

      <Container className="py-6 sm:py-8">{children}</Container>
    </div>
  );
}
