"use client";

import { Suspense, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Heart,
  MessageSquare,
  Search,
  ShoppingBag,
} from "lucide-react";
import { getCart } from "@/lib/api/cart";
import { getMeta } from "@/lib/api/catalog";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { HeaderAccountMenu } from "./HeaderAccountMenu";
import { NotificationBell } from "./NotificationBell";

function HeaderSearchForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = pathname === "/explore" ? (searchParams.get("q") ?? "") : "";

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const trimmed = String(formData.get("q") ?? "").trim();
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : "/explore");
  };

  return (
    <form
      key={urlQuery}
      onSubmit={onSubmit}
      role="search"
      className="relative min-w-0 flex-1 max-w-md"
    >
      <label htmlFor="header-search" className="sr-only">
        Search pre-loved fashion
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
      />
      <input
        id="header-search"
        name="q"
        type="search"
        defaultValue={urlQuery}
        placeholder="Search kurtas, denim, linen, brands..."
        className="block h-11 w-full rounded-[4px] border border-line-strong bg-background pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle transition-colors duration-150 focus-visible:border-sage focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sage sm:h-10"
      />
    </form>
  );
}

function HeaderSearchFallback() {
  return (
    <div className="relative flex-1 max-w-md">
      <div className="h-11 w-full rounded-[4px] border border-line bg-background sm:h-10" />
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: async () => {
      try {
        return await getMeta();
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  });

  const { data: cart } = useQuery({
    queryKey: ["cart", user?.id],
    queryFn: ({ signal }) => getCart(signal),
    enabled: Boolean(user),
    refetchOnWindowFocus: true,
    retry: false,
  });

  const categories = meta?.categories ?? [];
  const bagCount = user ? (cart?.count ?? 0) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <Container className="flex h-16 items-center gap-3 sm:gap-5">
        <Link
          href="/"
          className="shrink-0 font-serif text-2xl font-normal tracking-[0.08em] text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
        >
          LOOP
        </Link>

        <Suspense fallback={<HeaderSearchFallback />}>
          <HeaderSearchForm />
        </Suspense>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-5 md:flex"
        >
          <Link
            href="/explore"
            className={cn(
              "text-sm font-medium transition-colors duration-150 hover:text-sage focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage",
              pathname === "/explore" ? "text-ink" : "text-ink-muted",
            )}
          >
            Explore
          </Link>
          <Link
            href="/sell"
            className={cn(
              "text-sm font-medium transition-colors duration-150 hover:text-sage focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage",
              pathname.startsWith("/sell") ? "text-ink" : "text-ink-muted",
            )}
          >
            Sell
          </Link>
          {user ? (
            <Link
              href="/seller"
              className={cn(
                "text-sm font-medium transition-colors duration-150 hover:text-sage focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage",
                pathname.startsWith("/seller") ? "text-ink" : "text-ink-muted",
              )}
            >
              Seller hub
            </Link>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <Link
            href="/inbox"
            aria-label="Inbox"
            className="hidden h-11 w-11 items-center justify-center rounded-[4px] text-ink transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage md:inline-flex"
          >
            <MessageSquare className="h-[19px] w-[19px]" strokeWidth={1.75} />
          </Link>

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] text-ink transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <Heart className="h-[19px] w-[19px]" strokeWidth={1.75} />
          </Link>

          <NotificationBell />

          <Link
            href="/cart"
            aria-label={
              bagCount > 0 ? `Shopping bag, ${bagCount} items` : "Shopping bag"
            }
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-[4px] text-ink transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} />
            {bagCount > 0 ? (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold leading-none text-surface tabular-nums">
                {bagCount > 99 ? "99+" : bagCount}
              </span>
            ) : null}
          </Link>

          <HeaderAccountMenu />
        </div>
      </Container>

      {categories.length > 0 ? (
        <div className="hidden border-t border-line bg-surface md:block">
          <Container>
            <nav
              aria-label="Categories"
              className="flex items-center gap-6 overflow-x-auto py-2.5 no-scrollbar"
            >
              <Link
                href="/explore"
                className="shrink-0 text-xs font-medium text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                All pieces
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/explore?category=${encodeURIComponent(category.slug)}`}
                  className="shrink-0 text-xs font-medium text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
