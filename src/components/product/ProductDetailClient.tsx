"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { addToCart } from "@/lib/api/cart";
import { getMeta } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import {
  getProduct,
  getRelatedProducts,
  recordProductView,
} from "@/lib/api/products";
import { toggleWishlist } from "@/lib/api/wishlist";
import { useAuth } from "@/lib/auth";
import { getColourSwatchHex } from "@/lib/colours";
import type { ProductDetailOut } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { useToast } from "@/components/ui/Toast";
import { ReportModal } from "@/components/shared/ReportModal";
import { ConditionCard } from "./ConditionCard";
import { FitConfidence } from "./FitConfidence";
import { OfferModal } from "./OfferModal";
import { ProductGallery } from "./ProductGallery";
import { ProductInfoCard } from "./ProductInfoCard";
import { DeliveryProtection, SellerPanel } from "./ProductMetaPanels";
import { ProductMobileBar } from "./ProductMobileBar";
import { ProductRail } from "./ProductRail";
import { QuestionModal } from "./QuestionModal";

export interface ProductDetailClientProps {
  initialProduct: ProductDetailOut;
}

export function ProductDetailClient({
  initialProduct,
}: ProductDetailClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  const [offerOpen, setOfferOpen] = useState(false);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [addingToBag, setAddingToBag] = useState(false);
  const [wishlistPending, setWishlistPending] = useState(false);
  const [wishlistState, setWishlistState] = useState<{
    baseWishlisted: boolean;
    wishlisted: boolean;
    count: number;
  } | null>(null);

  const { data: product = initialProduct } = useQuery({
    queryKey: ["product", initialProduct.id, user?.id ?? "anon"],
    queryFn: ({ signal }) => getProduct(initialProduct.id, signal),
    initialData: initialProduct,
    enabled: Boolean(user),
    staleTime: 30_000,
  });

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const { data: related = [] } = useQuery({
    queryKey: ["product-related", product.id],
    queryFn: ({ signal }) => getRelatedProducts(product.id, signal),
    staleTime: 60_000,
    retry: false,
  });

  useEffect(() => {
    if (product.status !== "active" || product.is_owner) return;
    if (typeof window === "undefined") return;
    const key = `loop_viewed_${product.id}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
    void recordProductView(product.id).catch(() => {});
  }, [product.id, product.status, product.is_owner]);

  const isWishlisted =
    wishlistState && wishlistState.baseWishlisted === product.is_wishlisted
      ? wishlistState.wishlisted
      : product.is_wishlisted;
  const wishlistCount =
    wishlistState && wishlistState.baseWishlisted === product.is_wishlisted
      ? wishlistState.count
      : product.wishlist_count;

  const isActive = product.status === "active";

  const requireAuthThen = (action: () => void, nextUrl?: string) => {
    if (!user) {
      router.push(
        `/login?next=${encodeURIComponent(nextUrl ?? `/items/${product.id}`)}`,
      );
      return;
    }
    action();
  };

  const handleBuyNow = () => {
    if (!isActive) return;
    const target = `/checkout?items=${encodeURIComponent(product.id)}`;
    requireAuthThen(() => router.push(target), target);
  };

  const handleAddToBag = async () => {
    if (!isActive || addingToBag) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/items/${product.id}`)}`);
      return;
    }
    setAddingToBag(true);
    try {
      await addToCart(product.id);
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast({
        title: "Added to bag",
        description: product.title,
        tone: "success",
        action: { label: "View bag", href: "/cart" },
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/items/${product.id}`)}`);
        return;
      }
      toast({
        title: "Could not add to bag",
        description:
          err instanceof ApiError ? err.detail : "Please try again in a moment.",
        tone: "danger",
      });
    } finally {
      setAddingToBag(false);
    }
  };

  const handleWishlist = async () => {
    if (wishlistPending) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/items/${product.id}`)}`);
      return;
    }
    const next = !isWishlisted;
    const prev = wishlistState;
    setWishlistState({
      baseWishlisted: product.is_wishlisted,
      wishlisted: next,
      count: Math.max(0, wishlistCount + (next ? 1 : -1)),
    });
    setWishlistPending(true);
    try {
      const res = await toggleWishlist(product.id, next);
      setWishlistState({
        baseWishlisted: product.is_wishlisted,
        wishlisted: res.wishlisted,
        count: res.wishlist_count,
      });
    } catch (err) {
      setWishlistState(prev);
      toast({
        title: "Could not update wishlist",
        description: err instanceof ApiError ? err.detail : "Please try again.",
        tone: "danger",
      });
    } finally {
      setWishlistPending(false);
    }
  };

  return (
    <div className="pb-24 md:pb-14">
      <Container className="py-6 sm:py-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted"
        >
          <Link href="/explore" className="hover:text-ink">
            Explore
          </Link>
          {product.category ? (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={`/explore?category=${encodeURIComponent(product.category.slug)}`}
                className="hover:text-ink"
              >
                {product.category.name}
              </Link>
            </>
          ) : null}
          <span aria-hidden="true">/</span>
          <span className="truncate text-ink">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10 [&>*]:min-w-0">
          <div className="lg:col-span-7 lg:col-start-1">
            <ProductGallery
              images={product.images}
              title={product.title}
              isSample={product.is_sample}
            />
          </div>

          <div className="space-y-5 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-24">
            <ProductInfoCard
              product={product}
              isWishlisted={isWishlisted}
              wishlistCount={wishlistCount}
              wishlistPending={wishlistPending}
              addingToBag={addingToBag}
              onBuyNow={handleBuyNow}
              onAddToBag={() => void handleAddToBag()}
              onToggleWishlist={() => void handleWishlist()}
              onOpenOffer={() => requireAuthThen(() => setOfferOpen(true))}
              onOpenQuestion={() => requireAuthThen(() => setQuestionOpen(true))}
            />
            <SellerPanel seller={product.seller} />
            {product.delivery ? (
              <DeliveryProtection delivery={product.delivery} />
            ) : null}
          </div>

          <div className="space-y-6 lg:col-span-7 lg:col-start-1">
            <ConditionCard condition={product.condition} />
            <FitConfidence
              productId={product.id}
              template={product.measurement_template}
              measurements={product.measurements}
            />

            <section
              aria-label="Item description"
              className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
            >
              <h2 className="font-serif text-xl font-normal tracking-tight text-ink">
                Seller&apos;s notes
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {product.description}
              </p>

              {(product.style || product.colour) ? (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                  {product.style ? (
                    <Link
                      href={`/explore?style=${encodeURIComponent(product.style)}`}
                      className="inline-flex min-h-9 items-center rounded-[4px] border border-line-strong bg-background px-3 py-1 text-xs font-medium capitalize text-ink hover:border-ink"
                    >
                      {product.style}
                    </Link>
                  ) : null}
                  {product.colour ? (
                    <Link
                      href={`/explore?colour=${encodeURIComponent(product.colour)}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-line-strong bg-background px-3 py-1 text-xs font-medium capitalize text-ink hover:border-ink"
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border border-line-strong"
                        style={{
                          backgroundColor: getColourSwatchHex(product.colour),
                        }}
                      />
                      {product.colour}
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </section>

            {!product.is_owner ? (
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={() => requireAuthThen(() => setReportOpen(true))}
                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  Report this listing
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {related.length > 0 ? (
          <div className="mt-14 border-t border-line pt-10">
            <ProductRail
              title="Similar pieces"
              subtitle="More in this category"
              href={
                product.category
                  ? `/explore?category=${encodeURIComponent(product.category.slug)}`
                  : "/explore"
              }
              products={related}
            />
          </div>
        ) : null}
      </Container>

      <ProductMobileBar
        product={product}
        addingToBag={addingToBag}
        onAddToBag={() => void handleAddToBag()}
        onBuyNow={handleBuyNow}
      />

      {product.price_paise !== null ? (
        <OfferModal
          open={offerOpen}
          onClose={() => setOfferOpen(false)}
          productId={product.id}
          productTitle={product.title}
          pricePaise={product.price_paise}
          offerMinPercent={meta?.fees.offer_min_percent ?? 50}
          minPricePaise={meta?.fees.min_price_paise ?? 9900}
        />
      ) : null}

      <QuestionModal
        open={questionOpen}
        onClose={() => setQuestionOpen(false)}
        productId={product.id}
        productTitle={product.title}
      />

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="listing"
        targetId={product.id}
        targetLabel={product.title}
      />
    </div>
  );
}
