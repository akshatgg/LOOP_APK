"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Home,
  MessageSquare,
  Plus,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";

export function MobileTabBar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const accountHref = user ? "/account" : "/login";

  if (
    pathname.startsWith("/items/") ||
    /^\/sell\/[^/]+/.test(pathname) ||
    pathname.startsWith("/checkout") ||
    /^\/inbox\/[^/]+/.test(pathname) ||
    /^\/account\/orders\/[^/]+/.test(pathname) ||
    /^\/seller\/orders\/[^/]+/.test(pathname) ||
    /^\/admin\/orders\/[^/]+/.test(pathname)
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-sm md:hidden"
    >
      <div className="grid grid-cols-5 items-center px-1 pb-[env(safe-area-inset-bottom)]">
        <Link
          href="/"
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
            pathname === "/" ? "text-ink" : "text-ink-subtle",
          )}
        >
          <Home className="h-5 w-5" strokeWidth={pathname === "/" ? 2 : 1.75} />
          <span>Home</span>
        </Link>

        <Link
          href="/explore"
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
            pathname.startsWith("/explore") ? "text-ink" : "text-ink-subtle",
          )}
        >
          <Compass
            className="h-5 w-5"
            strokeWidth={pathname.startsWith("/explore") ? 2 : 1.75}
          />
          <span>Explore</span>
        </Link>

        <Link
          href="/sell"
          aria-label="Sell an item"
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage"
        >
          <span
            className={cn(
              "flex h-9 w-12 items-center justify-center rounded-[4px] border transition-colors duration-150",
              pathname.startsWith("/sell")
                ? "border-sage bg-sage text-surface"
                : "border-ink bg-ink text-surface",
            )}
          >
            <Plus className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="text-[11px] font-medium text-ink">Sell</span>
        </Link>

        <Link
          href="/inbox"
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
            pathname.startsWith("/inbox") ? "text-ink" : "text-ink-subtle",
          )}
        >
          <MessageSquare
            className="h-5 w-5"
            strokeWidth={pathname.startsWith("/inbox") ? 2 : 1.75}
          />
          <span>Inbox</span>
        </Link>

        <Link
          href={accountHref}
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
            pathname.startsWith("/account") ||
              pathname === "/login" ||
              pathname === "/signup"
              ? "text-ink"
              : "text-ink-subtle",
          )}
        >
          <UserIcon
            className="h-5 w-5"
            strokeWidth={
              pathname.startsWith("/account") ||
              pathname === "/login" ||
              pathname === "/signup"
                ? 2
                : 1.75
            }
          />
          <span>{user ? "Account" : "Sign in"}</span>
        </Link>
      </div>
    </nav>
  );
}
