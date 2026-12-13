"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Store } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

const ACCOUNT_NAV_ITEMS = [
  { href: "/account", label: "Overview", exact: true },
  { href: "/account/orders", label: "Orders", exact: false },
  { href: "/account/wishlist", label: "Wishlist", exact: false },
  { href: "/inbox", label: "Messages", exact: false },
  { href: "/account/offers", label: "Offers", exact: false },
  { href: "/account/measurements", label: "Measurements", exact: false },
  { href: "/account/disputes", label: "Reports", exact: false },
  { href: "/account/profile", label: "Profile & addresses", exact: false },
] as const;

function isNavActive(pathname: string, href: string, exact: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/account")}`);
    }
  }, [authLoading, user, router, pathname]);

  if (authLoading || !user) {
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

  return (
    <div className="pb-12">
      {/* Mobile horizontal sub-nav */}
      <div className="border-b border-line bg-surface lg:hidden">
        <Container className="pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
              Account
            </p>
            <Link
              href="/seller"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-hover hover:text-ink"
            >
              <Store className="h-3.5 w-3.5" aria-hidden="true" />
              Switch to selling
            </Link>
          </div>
          <nav
            aria-label="Account sections"
            className="mt-2 flex gap-1 overflow-x-auto no-scrollbar"
          >
            {ACCOUNT_NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "min-h-11 shrink-0 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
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

      <Container className="py-6 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
          {/* Desktop left rail */}
          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <p className="px-3 text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
              Account
            </p>
            <nav aria-label="Account sections" className="mt-2 space-y-1">
              {ACCOUNT_NAV_ITEMS.map((item) => {
                const active = isNavActive(pathname, item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center rounded-[4px] px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                      active
                        ? "bg-surface text-ink shadow-xs ring-1 ring-line"
                        : "text-ink-muted hover:bg-surface-muted/70 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-line pt-4">
              <Link
                href="/seller"
                className="flex min-h-10 items-center justify-between rounded-[4px] border border-line bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink-subtle hover:text-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <span className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-sage" aria-hidden="true" />
                  Switch to selling
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </Container>
    </div>
  );
}
