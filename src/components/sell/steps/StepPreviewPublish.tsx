"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { publishListing } from "@/lib/api/listings";
import { formatINR } from "@/lib/format";
import { mapProblemToStep, WIZARD_STEPS } from "@/lib/sell-wizard";
import type { ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ConditionCard } from "@/components/product/ConditionCard";
import { ProductGallery } from "@/components/product/ProductGallery";

export interface StepPreviewPublishProps {
  product: ProductDetailOut;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onJumpToStep: (step: number) => void;
  onBack: () => void;
}

export function StepPreviewPublish({
  product,
  isActiveListing,
  onProductUpdated,
  onJumpToStep,
  onBack,
}: StepPreviewPublishProps) {
  const [publishing, setPublishing] = useState(false);
  const [publishedSuccess, setPublishedSuccess] = useState(false);
  const [publishError, setPublishError] = useState<unknown>(null);

  const problems = product.owner?.publish_problems ?? [];

  const handlePublish = async () => {
    setPublishError(null);
    setPublishing(true);
    try {
      const updated = await publishListing(product.id);
      onProductUpdated(updated);
      setPublishedSuccess(true);
    } catch (err) {
      setPublishError(err);
    } finally {
      setPublishing(false);
    }
  };

  if (publishedSuccess) {
    return (
      <div className="rounded-[8px] border border-sage/40 bg-surface p-6 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-sage-hover">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-serif text-2xl font-normal tracking-tight text-ink sm:text-3xl">
          Your listing is live
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Buyers across India can now discover your piece, check its Condition
          Card, and buy or send an offer.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/items/${product.id}`}
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            View live listing
          </Link>
          <Link
            href="/sell"
            className={buttonClasses({ variant: "secondary", size: "lg" })}
          >
            List another item
          </Link>
          <Link
            href="/seller/listings"
            className={buttonClasses({ variant: "ghost", size: "lg" })}
          >
            My listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          {isActiveListing ? "Review your live listing" : "Preview & publish"}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          This is how buyers will see your item.
        </p>
      </div>

      <ApiErrorAlert error={publishError} />

      {!isActiveListing && problems.length > 0 ? (
        <div className="rounded-[8px] border border-warning/35 bg-warning/10 p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">
                Complete {problems.length}{" "}
                {problems.length === 1 ? "item" : "items"} before publishing:
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                {problems.map((problem) => {
                  const targetStep = mapProblemToStep(problem);
                  const stepMeta = WIZARD_STEPS.find(
                    (s) => s.step === targetStep,
                  );
                  return (
                    <li
                      key={problem}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span>• {problem}</span>
                      <button
                        type="button"
                        onClick={() => onJumpToStep(targetStep)}
                        className="font-medium text-ink underline underline-offset-4 hover:text-sage"
                      >
                        Fix in Step {targetStep} ({stepMeta?.shortTitle})
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {/* Preview card */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery
            images={product.images}
            title={product.title || "Draft listing"}
          />
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-[8px] border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted">
                {product.brand_name ?? "Brand not set"}
              </p>
              <Badge variant={isActiveListing ? "sage" : "neutral"}>
                {isActiveListing ? "Live" : "Draft"}
              </Badge>
            </div>
            <h3 className="mt-1 font-serif text-2xl font-normal text-ink">
              {product.title || "Untitled draft"}
            </h3>
            <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
              {product.price_paise !== null
                ? formatINR(product.price_paise)
                : "Price not set"}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs">
              <div>
                <dt className="text-ink-subtle">Category</dt>
                <dd className="font-medium text-ink">
                  {product.category?.name ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Size</dt>
                <dd className="font-medium text-ink">
                  {product.size_label ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Colour</dt>
                <dd className="font-medium capitalize text-ink">
                  {product.colour ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Ships from</dt>
                <dd className="font-medium text-ink">
                  {product.city ?? "—"}
                </dd>
              </div>
            </dl>
            {product.description ? (
              <p className="mt-4 whitespace-pre-wrap border-t border-line pt-3 text-xs leading-relaxed text-ink-muted">
                {product.description}
              </p>
            ) : null}
          </div>

          {product.measurements.length > 0 ? (
            <div className="rounded-[8px] border border-line bg-surface p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
                Measurements
              </p>
              <dl className="mt-2 divide-y divide-line text-xs">
                {product.measurements.map((m) => (
                  <div key={m.key} className="flex justify-between py-1.5">
                    <dt className="text-ink-muted">{m.label}</dt>
                    <dd className="font-medium tabular-nums text-ink">
                      {m.value_cm} cm
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>

      <ConditionCard condition={product.condition} />

      {/* Bottom sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={publishing}
            onClick={onBack}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Button>

          {isActiveListing ? (
            <div className="flex items-center gap-2">
              <Link
                href="/seller/listings"
                className={buttonClasses({ variant: "secondary", size: "md" })}
              >
                My listings
              </Link>
              <Link
                href={`/items/${product.id}`}
                className={buttonClasses({ variant: "primary", size: "md" })}
              >
                <span>View live listing</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <Button
              type="button"
              variant="accent"
              size="md"
              loading={publishing}
              onClick={() => void handlePublish()}
            >
              Publish listing
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
