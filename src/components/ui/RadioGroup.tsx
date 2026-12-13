"use client";

import { cn } from "@/lib/cn";
import type { Option } from "@/lib/types";

export interface RadioGroupProps {
  name: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  columns?: 1 | 2;
  className?: string;
}

export function RadioGroup({
  name,
  options,
  value,
  onChange,
  ariaLabel,
  columns = 1,
  className,
}: RadioGroupProps) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "grid gap-2.5",
        columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1",
        className,
      )}
    >
      {options.map((option) => {
        const checked = value === option.value;
        return (
          <label
            key={option.value}
            className={cn(
              "flex min-h-11 cursor-pointer items-start gap-3 rounded-[4px] border px-3.5 py-3 transition-colors duration-150",
              checked
                ? "border-sage bg-sage-soft/45"
                : "border-line bg-surface hover:border-line-strong",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-150",
                checked ? "border-sage bg-sage" : "border-line-strong bg-surface",
              )}
            >
              {checked ? (
                <span className="h-1.5 w-1.5 rounded-full bg-surface" />
              ) : null}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-ink">
                {option.label}
              </span>
              {option.description ? (
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                  {option.description}
                </span>
              ) : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}
