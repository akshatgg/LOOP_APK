"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ruler } from "lucide-react";
import { getMeta } from "@/lib/api/catalog";
import { getMyMeasurements } from "@/lib/api/users";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import type { UserMeasurementsMap } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  MEASUREMENT_TEMPLATE_TABS,
  MeasurementsTabForm,
  type MeasurementTemplateKey,
} from "./MeasurementsTabForm";

export function MeasurementsClient() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<MeasurementTemplateKey>("top");

  const metaQuery = useQuery({
    queryKey: ["meta"],
    queryFn: () => getMeta(),
    staleTime: 5 * 60_000,
  });

  const measurementsQuery = useQuery({
    queryKey: ["my-measurements", user?.id],
    queryFn: ({ signal }) => getMyMeasurements(signal),
    enabled: Boolean(user),
  });

  const isLoading = metaQuery.isLoading || measurementsQuery.isLoading;
  const isError = metaQuery.isError || measurementsQuery.isError;
  const error = metaQuery.error ?? measurementsQuery.error;

  const templates = metaQuery.data?.measurement_templates ?? {};
  const savedMap = measurementsQuery.data?.measurements ?? {};
  const currentFields = templates[activeTab] ?? [];

  const handleSaved = (updated: UserMeasurementsMap) => {
    queryClient.setQueryData(["my-measurements", user?.id], {
      measurements: updated,
    });
    void queryClient.invalidateQueries({ queryKey: ["product-fit"] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
          Fit Confidence setup
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Save flat garment measurements to compare against listings before you
          buy.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-[8px] border border-sage/40 bg-sage-soft/35 p-4 text-sm text-ink">
        <Ruler
          className="mt-0.5 h-5 w-5 shrink-0 text-sage-hover"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="font-medium">
            Lay a piece that fits you well flat and measure it — not your body.
          </p>
          <p className="text-xs leading-relaxed text-ink-muted">
            All inputs are in centimetres (cm). Any field left blank clears that
            measurement. Comparison results are guides based on seller-provided
            numbers, not a fit guarantee.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-64 w-full rounded-[8px]" />
        </div>
      ) : isError ? (
        <div className="space-y-4">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load measurement templates."
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void metaQuery.refetch();
              void measurementsQuery.refetch();
            }}
          >
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          <div
            role="tablist"
            aria-label="Garment categories"
            className="flex overflow-x-auto border-b border-line no-scrollbar"
          >
            {MEASUREMENT_TEMPLATE_TABS.map((tab) => {
              const selected = tab.id === activeTab;
              const filledCount = Object.keys(savedMap[tab.id] ?? {}).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "min-h-11 shrink-0 border-b-2 px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
                    selected
                      ? "border-ink text-ink"
                      : "border-transparent text-ink-muted hover:text-ink",
                  )}
                >
                  <span>{tab.label}</span>
                  {filledCount > 0 ? (
                    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface-muted px-1.5 text-xs text-ink-muted tabular-nums">
                      {filledCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <MeasurementsTabForm
            key={`${activeTab}-${JSON.stringify(savedMap[activeTab] ?? {})}`}
            template={activeTab}
            fields={currentFields}
            savedValues={savedMap[activeTab] ?? {}}
            onSaved={handleSaved}
          />
        </div>
      )}
    </div>
  );
}
