"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Tag } from "lucide-react";
import { getMyOffers, getSellerOffers } from "@/lib/api/offers";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductImage } from "@/components/product/ProductImage";
import { SellerSubNav } from "@/components/seller/SellerSubNav";
import { OfferCard } from "./OfferCard";

export function OffersListClient({ mode }: { mode: "buyer" | "seller" }) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const routePath = mode === "seller" ? "/seller/offers" : "/account/offers";

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(routePath)}`);
    }
  }, [authLoading, user, router, routePath]);

  const {
    data: offers = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["offers", mode, user?.id],
    queryFn: ({ signal }) =>
      mode === "seller" ? getSellerOffers(signal) : getMyOffers(signal),
    enabled: Boolean(user),
  });

  if (authLoading || !user) {
    const skeleton = (
      <div>
        <Skeleton className="h-9 w-48" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-36 w-full rounded-[8px]" />
          ))}
        </div>
      </div>
    );
    return mode === "seller" ? (
      <Container className="py-10">{skeleton}</Container>
    ) : (
      skeleton
    );
  }

  const content = (
    <>
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            {mode === "seller" ? "Offers received" : "Your offers"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {mode === "seller"
              ? "Accept, counter, or decline offers from interested buyers."
              : "Track your active offers, respond to counter-offers, or check out accepted prices."}
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-36 w-full rounded-[8px]" />
            ))}
          </div>
        ) : isError ? (
          <div className="space-y-4">
            <ApiErrorAlert
              error={error}
              fallbackMessage="Could not load offers."
            />
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : offers.length === 0 ? (
          <EmptyState
            title="No offers yet"
            description={
              mode === "seller"
                ? "When buyers send offers on your listings, they appear here."
                : "Make an offer from any listing page or inside your messages."
            }
            icon={<Tag className="h-5 w-5" />}
            action={
              mode === "buyer" ? (
                <Link
                  href="/explore"
                  className={buttonClasses({ variant: "primary" })}
                >
                  Explore pieces
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="space-y-4">
            {offers.map((offer) => (
              <li
                key={offer.id}
                className="rounded-[8px] border border-line bg-surface p-5"
              >
                <div className="grid gap-5 md:grid-cols-12 md:items-center">
                  <div className="flex items-center gap-4 md:col-span-6">
                    <Link
                      href={`/items/${offer.product.id}`}
                      className="w-16 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted"
                    >
                      <ProductImage
                        src={offer.product.image_url}
                        alt={offer.product.title}
                        aspectClassName="aspect-[4/5]"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/items/${offer.product.id}`}
                        className="line-clamp-2 text-sm font-medium text-ink hover:text-sage"
                      >
                        {offer.product.title}
                      </Link>
                      {offer.product.price_paise !== null ? (
                        <p className="mt-1 text-xs text-ink-muted">
                          Listed at {formatINR(offer.product.price_paise)}
                        </p>
                      ) : null}
                      <Link
                        href={`/inbox/${offer.conversation_id}`}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-ink underline underline-offset-4 hover:text-sage"
                      >
                        <MessageSquare
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        View conversation
                      </Link>
                    </div>
                  </div>

                  <div className="md:col-span-6">
                    <OfferCard
                      offer={offer}
                      listedPricePaise={offer.product.price_paise}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
    </>
  );

  if (mode === "seller") {
    return (
      <div>
        <SellerSubNav />
        <Container className="py-8 sm:py-10">{content}</Container>
      </div>
    );
  }

  return <div>{content}</div>;
}
