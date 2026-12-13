"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

const SELLER_NAV_ITEMS = [
  { href: "/seller", label: "Overview", exact: true },
  { href: "/seller/listings", label: "Listings", exact: false },
  { href: "/seller/orders", label: "Orders", exact: false },
  { href: "/seller/offers", label: "Offers", exact: false },
  { href: "/inbox", label: "Messages", exact: false },
];

export function SellerSubNav() {
  const pathname = usePathname();

  return (
    <div className="border-b border-line bg-surface">
      <Container className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
            Seller hub
          </p>
          <nav
            aria-label="Seller sections"
            className="mt-2 flex gap-1 overflow-x-auto no-scrollbar"
          >
            {SELLER_NAV_ITEMS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "min-h-11 shrink-0 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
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
        </div>

        <div className="pb-3 sm:pb-2.5">
          <Link
            href="/sell"
            className={buttonClasses({ variant: "primary", size: "sm" })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            List an item
          </Link>
        </div>
      </Container>
    </div>
  );
}
