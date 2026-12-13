"use client";

import { useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getMeta } from "@/lib/api/catalog";
import { getProduct } from "@/lib/api/products";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { WIZARD_STEPS } from "@/lib/sell-wizard";
import type { ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { StepAbout } from "./steps/StepAbout";
import { StepCategoryBrand } from "./steps/StepCategoryBrand";
import { StepCondition } from "./steps/StepCondition";
import { StepHygiene } from "./steps/StepHygiene";
import { StepMeasurements } from "./steps/StepMeasurements";
import { StepPhotos } from "./steps/StepPhotos";
import { StepPickup } from "./steps/StepPickup";
import { StepPreviewPublish } from "./steps/StepPreviewPublish";
import { StepPrice } from "./steps/StepPrice";
import { StepSizeColour } from "./steps/StepSizeColour";

export function SellWizardClient({ productId }: { productId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();

  const rawStep = Number(searchParams.get("step") ?? "1");
  const step =
    Number.isInteger(rawStep) && rawStep >= 1 && rawStep <= 10 ? rawStep : 1;

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(
        `/login?next=${encodeURIComponent(`/sell/${productId}?step=${step}`)}`,
      );
    }
  }, [authLoading, user, router, productId, step]);

  const {
    data: product,
    isLoading: productLoading,
    isError: productError,
    error: productErrObj,
    refetch: refetchProduct,
  } = useQuery({
    queryKey: ["product", productId, user?.id],
    queryFn: ({ signal }) => getProduct(productId, signal),
    enabled: Boolean(user),
    retry: false,
  });

  const {
    data: meta,
    isLoading: metaLoading,
    isError: metaError,
    error: metaErrObj,
    refetch: refetchMeta,
  } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
    staleTime: 5 * 60_000,
  });

  const goToStep = useCallback(
    (nextStep: number) => {
      const clamped = Math.max(1, Math.min(10, nextStep));
      router.replace(`/sell/${productId}?step=${clamped}`, { scroll: false });
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router, productId],
  );

  const handleProductUpdated = useCallback(
    (updated: ProductDetailOut) => {
      queryClient.setQueryData(["product", productId, user?.id], updated);
      void queryClient.invalidateQueries({ queryKey: ["seller-listings"] });
    },
    [queryClient, productId, user?.id],
  );

  if (authLoading || !user || productLoading || metaLoading) {
    return (
      <Container className="max-w-3xl py-8">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-3 h-2 w-full" />
        <Skeleton className="mt-8 h-96 w-full rounded-[8px]" />
      </Container>
    );
  }

  if (productError || metaError) {
    return (
      <Container className="max-w-3xl py-10 space-y-4">
        <ApiErrorAlert
          error={productErrObj ?? metaErrObj}
          fallbackMessage="Could not load this listing editor."
        />
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              void refetchProduct();
              void refetchMeta();
            }}
          >
            Try again
          </Button>
          <Link
            href="/seller/listings"
            className={buttonClasses({ variant: "ghost" })}
          >
            Back to My listings
          </Link>
        </div>
      </Container>
    );
  }

  if (!product || !meta) return null;

  if (!product.is_owner) {
    return (
      <Container className="max-w-3xl py-10">
        <EmptyState
          title="You can't edit this listing"
          description="Only the seller who created this listing can open it in the editor."
          action={
            <Link
              href="/sell"
              className={buttonClasses({ variant: "primary" })}
            >
              Start your own listing
            </Link>
          }
        />
      </Container>
    );
  }

  if (product.status !== "draft" && product.status !== "active") {
    return (
      <Container className="max-w-3xl py-10">
        <EmptyState
          title={`This listing is ${product.status}`}
          description={
            product.status === "reserved"
              ? "Someone is checking out with this item right now, so it cannot be edited."
              : "Sold or removed listings cannot be edited."
          }
          action={
            <Link
              href="/seller/listings"
              className={buttonClasses({ variant: "primary" })}
            >
              Back to My listings
            </Link>
          }
        />
      </Container>
    );
  }

  const isActiveListing = product.status === "active";
  const currentStepMeta = WIZARD_STEPS[step - 1] ?? WIZARD_STEPS[0];

  return (
    <div className="pb-24">
      {/* Slim wizard progress header */}
      <div className="border-b border-line bg-surface">
        <Container className="max-w-3xl py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-ink-muted">
                {isActiveListing ? "Edit listing" : "New listing"} · Step {step}{" "}
                of 10 · {currentStepMeta.title}
              </p>
            </div>
            <Link
              href="/seller/listings"
              className="text-xs font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Save &amp; exit
            </Link>
          </div>

          <div
            aria-hidden="true"
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
          >
            <div
              className="h-full rounded-full bg-sage transition-all duration-150"
              style={{ width: `${(step / 10) * 100}%` }}
            />
          </div>

          <nav
            aria-label="Listing steps"
            className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
          >
            {WIZARD_STEPS.map((item) => {
              const current = item.step === step;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => goToStep(item.step)}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "shrink-0 rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors duration-150",
                    current
                      ? "border-ink bg-ink text-surface"
                      : "border-line bg-background text-ink-muted hover:border-line-strong hover:text-ink",
                  )}
                >
                  {item.step}. {item.shortTitle}
                </button>
              );
            })}
          </nav>
        </Container>
      </div>

      <Container className="max-w-3xl py-6 sm:py-8">
        {step === 1 ? (
          <StepPhotos
            product={product}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(1)}
            onNext={() => goToStep(2)}
          />
        ) : step === 2 ? (
          <StepAbout
            product={product}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(1)}
            onNext={() => goToStep(3)}
          />
        ) : step === 3 ? (
          <StepCategoryBrand
            product={product}
            meta={meta}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(2)}
            onNext={() => goToStep(4)}
          />
        ) : step === 4 ? (
          <StepSizeColour
            product={product}
            meta={meta}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(3)}
            onNext={() => goToStep(5)}
          />
        ) : step === 5 ? (
          <StepCondition
            product={product}
            meta={meta}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(4)}
            onNext={() => goToStep(6)}
          />
        ) : step === 6 ? (
          <StepMeasurements
            product={product}
            meta={meta}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(5)}
            onNext={() => goToStep(7)}
          />
        ) : step === 7 ? (
          <StepHygiene
            product={product}
            meta={meta}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(6)}
            onNext={() => goToStep(8)}
          />
        ) : step === 8 ? (
          <StepPrice
            product={product}
            meta={meta}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(7)}
            onNext={() => goToStep(9)}
          />
        ) : step === 9 ? (
          <StepPickup
            product={product}
            meta={meta}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onBack={() => goToStep(8)}
            onNext={() => goToStep(10)}
          />
        ) : (
          <StepPreviewPublish
            product={product}
            isActiveListing={isActiveListing}
            onProductUpdated={handleProductUpdated}
            onJumpToStep={goToStep}
            onBack={() => goToStep(9)}
          />
        )}
      </Container>
    </div>
  );
}
