"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, AlertTriangle, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ConditionCardOut } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

export interface ConditionCardProps {
  condition: ConditionCardOut;
  className?: string;
}

function severityBadgeVariant(severity: string | null): "warning" | "neutral" {
  if (severity === "noticeable" || severity === "major") return "warning";
  return "neutral";
}

function severityLabel(severity: string | null): string {
  if (!severity) return "Declared";
  return severity.charAt(0).toUpperCase() + severity.slice(1);
}

export function ConditionCard({ condition, className }: ConditionCardProps) {
  const [showClearList, setShowClearList] = useState(false);

  const presentIssues = condition.issues.filter((item) => item.present);
  const clearIssues = condition.issues.filter((item) => !item.present);

  const hasFront = (condition.photos.front ?? 0) > 0;
  const hasBack = (condition.photos.back ?? 0) > 0;
  const hasLabel = (condition.photos.label ?? 0) > 0;
  const defectCount = condition.photos.defect ?? 0;

  return (
    <section
      aria-label="Condition Card"
      className={cn(
        "rounded-[8px] border border-line bg-surface p-5 sm:p-6",
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
            Condition Card
          </p>
          <h2 className="mt-1 font-serif text-xl font-normal tracking-tight text-ink sm:text-2xl">
            {condition.label ?? "Condition not set yet"}
          </h2>
          {condition.description ? (
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              {condition.description}
            </p>
          ) : null}
        </div>
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Declared by the seller · Not inspected by LOOP
      </p>

      {/* Checklist */}
      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
          <span>Wear &amp; flaw checklist</span>
          <span>
            {condition.issues_answered} of 9 checked
          </span>
        </div>

        {presentIssues.length > 0 ? (
          <ul className="divide-y divide-line rounded-[4px] border border-line bg-background/50">
            {presentIssues.map((item) => (
              <li key={item.issue} className="px-3.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium text-ink">
                    <AlertTriangle
                      className={cn(
                        "h-4 w-4 shrink-0",
                        item.severity === "noticeable" ||
                          item.severity === "major"
                          ? "text-warning"
                          : "text-ink-muted",
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                  </span>
                  <Badge variant={severityBadgeVariant(item.severity)}>
                    {severityLabel(item.severity)}
                  </Badge>
                </div>
                {item.note ? (
                  <p className="mt-1.5 pl-6 text-xs leading-relaxed text-ink-muted">
                    {item.note}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : condition.issues_answered > 0 ? (
          <div className="flex items-center gap-2 rounded-[4px] border border-sage/30 bg-sage-soft/35 px-3.5 py-2.5 text-sm text-ink">
            <Check className="h-4 w-4 shrink-0 text-sage-hover" aria-hidden="true" />
            <span>No flaws declared across checked items</span>
          </div>
        ) : (
          <p className="text-sm text-ink-muted">
            Condition checklist has not been completed yet.
          </p>
        )}

        {clearIssues.length > 0 ? (
          <div className="rounded-[4px] border border-line bg-surface-muted/40 px-3.5 py-2.5">
            <button
              type="button"
              onClick={() => setShowClearList((prev) => !prev)}
              aria-expanded={showClearList}
              className="flex min-h-8 w-full items-center justify-between gap-2 text-left text-xs font-medium text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
            >
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                <span>None declared ({clearIssues.length})</span>
              </span>
              {showClearList ? (
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </button>

            {showClearList ? (
              <ul className="mt-2.5 grid grid-cols-1 gap-1.5 border-t border-line pt-2.5 sm:grid-cols-2">
                {clearIssues.map((item) => (
                  <li
                    key={item.issue}
                    className="flex items-center gap-1.5 text-xs text-ink-muted"
                  >
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-sage"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 truncate text-xs text-ink-subtle">
                {clearIssues.map((item) => item.label).join(" · ")}
              </p>
            )}
          </div>
        ) : null}
      </div>

      {/* Photo coverage */}
      <div className="mt-5 border-t border-line pt-4">
        <p className="text-xs font-medium text-ink-muted">Seller photo coverage</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px]",
                hasFront
                  ? "border-sage bg-sage-soft text-sage-hover"
                  : "border-line-strong text-ink-subtle",
              )}
            >
              {hasFront ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : "–"}
            </span>
            <span className={hasFront ? "text-ink" : "text-ink-subtle"}>
              Front
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px]",
                hasBack
                  ? "border-sage bg-sage-soft text-sage-hover"
                  : "border-line-strong text-ink-subtle",
              )}
            >
              {hasBack ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : "–"}
            </span>
            <span className={hasBack ? "text-ink" : "text-ink-subtle"}>
              Back
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px]",
                hasLabel
                  ? "border-sage bg-sage-soft text-sage-hover"
                  : "border-line-strong text-ink-subtle",
              )}
            >
              {hasLabel ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : "–"}
            </span>
            <span className={hasLabel ? "text-ink" : "text-ink-muted"}>
              {condition.label_photo_unavailable && !hasLabel
                ? "No label"
                : "Label"}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px]",
                defectCount > 0
                  ? "border-sage bg-sage-soft text-sage-hover"
                  : "border-line-strong text-ink-subtle",
              )}
            >
              {defectCount > 0 ? (
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              ) : (
                "–"
              )}
            </span>
            <span className={defectCount > 0 ? "text-ink" : "text-ink-muted"}>
              Flaw close-ups {defectCount}
            </span>
          </span>
        </div>
      </div>

      {/* Hygiene */}
      {condition.hygiene_declared ? (
        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3.5 text-xs text-ink-muted">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
          <span>Hygiene: seller confirms the item has been cleaned</span>
        </div>
      ) : null}
    </section>
  );
}
