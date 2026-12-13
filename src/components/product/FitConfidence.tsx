"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronUp, Ruler } from "lucide-react";
import { getProductFit } from "@/lib/api/products";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import type { FitVerdict, MeasurementOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

const COMPARABLE_TEMPLATES = new Set(["top", "bottom", "dress", "jacket"]);

const TEMPLATE_DISPLAY: Record<string, string> = {
  top: "top",
  bottom: "bottom",
  dress: "dress",
  jacket: "jacket",
  footwear: "footwear",
  bag: "bag",
};

function verdictLabel(verdict: FitVerdict, diffCm: number): string {
  const abs = Math.abs(diffCm);
  const formatted = Number.isInteger(abs) ? `${abs}` : abs.toFixed(1);
  switch (verdict) {
    case "close":
      return "About the same";
    case "slightly_larger":
      return `${formatted} cm bigger`;
    case "slightly_smaller":
      return `${formatted} cm smaller`;
    case "larger":
      return `${formatted} cm bigger`;
    case "smaller":
      return `${formatted} cm smaller`;
  }
}

function verdictBarColor(verdict: FitVerdict): string {
  if (verdict === "close") return "bg-sage";
  if (verdict === "slightly_larger" || verdict === "slightly_smaller") {
    return "bg-ink-muted";
  }
  return "bg-warning";
}

function summaryBadgeVariant(
  summary: "similar" | "mixed" | "different" | "not_enough_data",
): "sage" | "warning" | "neutral" {
  if (summary === "similar") return "sage";
  if (summary === "different") return "warning";
  return "neutral";
}

export interface FitConfidenceProps {
  productId: string;
  template: string;
  measurements: MeasurementOut[];
  className?: string;
}

export function FitConfidence({
  productId,
  template,
  measurements,
  className,
}: FitConfidenceProps) {
  const { user, isLoading: authLoading } = useAuth();
  const [showHowTo, setShowHowTo] = useState(false);

  const isComparable = COMPARABLE_TEMPLATES.has(template);
  const hasMeasurements = measurements.length > 0;

  const {
    data: fit,
    isLoading: fitLoading,
    isError: fitError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["product-fit", productId, user?.id],
    queryFn: ({ signal }) => getProductFit(productId, signal),
    enabled: Boolean(user && isComparable),
    retry: false,
  });

  if (!hasMeasurements && !isComparable) {
    return null;
  }

  const templateName = TEMPLATE_DISPLAY[template] ?? "garment";

  return (
    <section
      aria-label="Measurements and Fit Confidence"
      className={cn(
        "rounded-[8px] border border-line bg-surface p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Ruler className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h2 className="font-serif text-xl font-normal tracking-tight text-ink">
            Measurements &amp; comparison
          </h2>
        </div>
      </div>

      {/* Measurements table */}
      {hasMeasurements ? (
        <dl className="mt-4 divide-y divide-line rounded-[4px] border border-line bg-background/40">
          {measurements.map((m) => (
            <div
              key={m.key}
              className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-sm"
            >
              <dt className="text-ink-muted">{m.label}</dt>
              <dd className="font-medium tabular-nums text-ink">
                {m.value_cm} cm
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">
          No flat measurements listed yet.
        </p>
      )}

      {/* Comparison */}
      {isComparable ? (
        <div className="mt-5 border-t border-line pt-4">
          {authLoading ? (
            <Skeleton className="h-16 w-full" />
          ) : !user ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-line bg-surface-muted/40 px-3.5 py-3">
              <p className="text-sm text-ink-muted">
                Compare these measurements with a {templateName} from your wardrobe.
              </p>
              <Link
                href={`/login?next=${encodeURIComponent(`/items/${productId}`)}`}
                className="text-sm font-medium text-ink underline underline-offset-4 hover:text-sage"
              >
                Log in to compare with your measurements
              </Link>
            </div>
          ) : fitLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : fitError ? (
            <div className="space-y-3">
              <ApiErrorAlert
                error={error}
                fallbackMessage="Could not compare measurements right now."
              />
              <Button size="sm" variant="secondary" onClick={() => void refetch()}>
                Try again
              </Button>
            </div>
          ) : fit && !fit.available ? (
            fit.reason === "no_saved_measurements" ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-line bg-surface-muted/40 px-3.5 py-3">
                <p className="text-sm text-ink-muted">
                  Save the measurements of a {templateName} you wear comfortably to compare.
                </p>
                <Link
                  href="/account/measurements"
                  className="text-sm font-medium text-ink underline underline-offset-4 hover:text-sage"
                >
                  Add my measurements
                </Link>
              </div>
            ) : null
          ) : fit && fit.available ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">{fit.headline}</p>
                <Badge variant={summaryBadgeVariant(fit.summary)}>
                  {fit.summary === "similar"
                    ? "Close match"
                    : fit.summary === "mixed"
                      ? "Mixed"
                      : fit.summary === "different"
                        ? "Different"
                        : "Partial data"}
                </Badge>
              </div>

              {fit.lines.length > 0 ? (
                <div className="space-y-3">
                  {fit.lines.map((line) => {
                    const clamped = Math.max(-8, Math.min(8, line.difference_cm));
                    const widthPct = (Math.abs(clamped) / 8) * 50;
                    const leftPct = clamped >= 0 ? 50 : 50 - widthPct;

                    return (
                      <div
                        key={line.key}
                        className="rounded-[4px] border border-line bg-background/40 px-3.5 py-2.5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                          <span className="font-medium text-ink">{line.label}</span>
                          <span className="text-xs font-medium text-ink-muted">
                            {verdictLabel(line.verdict, line.difference_cm)}
                          </span>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between text-xs tabular-nums text-ink-muted">
                          <span>This item: {line.garment_cm} cm</span>
                          <span>Yours: {line.yours_cm} cm</span>
                        </div>

                        {/* Centered ±8 cm indicator */}
                        <div
                          aria-hidden="true"
                          className="relative mt-2 h-2 w-full rounded-full bg-surface-muted"
                        >
                          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-line-strong" />
                          <div
                            className={cn(
                              "absolute top-0 bottom-0 rounded-full transition-all duration-150",
                              verdictBarColor(line.verdict),
                            )}
                            style={{
                              left: `${leftPct}%`,
                              width: `${Math.max(widthPct, 3)}%`,
                            }}
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="mt-1 flex justify-between text-[10px] text-ink-subtle"
                        >
                          <span>-8 cm</span>
                          <span>0</span>
                          <span>+8 cm</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <p className="text-xs leading-relaxed text-ink-muted">
                {fit.disclaimer}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* How to measure disclosure */}
      <div className="mt-4 border-t border-line pt-3">
        <button
          type="button"
          onClick={() => setShowHowTo((prev) => !prev)}
          aria-expanded={showHowTo}
          className="flex min-h-9 items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
        >
          <span>How these measurements are taken</span>
          {showHowTo ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {showHowTo ? (
          <div className="mt-2.5 space-y-1.5 rounded-[4px] border border-line bg-surface-muted/40 p-3 text-xs leading-relaxed text-ink-muted">
            <p>
              All measurements are taken with the garment laid flat on a surface,
              not on a body.
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Chest / Bust: measured flat across pit to pit, multiplied by 2.</li>
              <li>Shoulder: straight across from left shoulder seam to right.</li>
              <li>Length: from the highest point of the shoulder down to the hem.</li>
              <li>Sleeve: from shoulder seam down the outer edge to the cuff.</li>
              <li>Waist / Hip: measured flat across the waistband or widest point, multiplied by 2.</li>
              <li>Inseam: from the crotch seam along the inner leg to the hem.</li>
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
