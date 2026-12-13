"use client";

import { MapPin, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import type { AddressOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export interface AddressSectionProps {
  addresses: AddressOut[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
  onAddNew: () => void;
}

export function AddressSection({
  addresses,
  isLoading,
  isError,
  error,
  selectedId,
  onSelect,
  onRetry,
  onAddNew,
}: AddressSectionProps) {
  return (
    <section
      aria-label="Delivery address"
      className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h2 className="font-serif text-xl font-normal text-ink">
            Delivery address
          </h2>
        </div>

        <Button variant="secondary" size="sm" onClick={onAddNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add new address
        </Button>
      </div>

      <p className="mt-1 text-xs text-ink-muted">
        The seller only sees your name, city, and pincode. Full address is
        shared with the courier.
      </p>

      {isLoading ? (
        <div className="mt-4 space-y-2.5">
          <Skeleton className="h-24 w-full rounded-[4px]" />
          <Skeleton className="h-24 w-full rounded-[4px]" />
        </div>
      ) : isError ? (
        <div className="mt-4 space-y-3">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load saved addresses."
          />
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : addresses.length === 0 ? (
        <div className="mt-4 rounded-[4px] border border-dashed border-line-strong bg-background/60 p-5 text-center">
          <p className="text-sm font-medium text-ink">No saved addresses yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Add your delivery address to place this order.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={onAddNew}
            className="mt-3"
          >
            Add new address
          </Button>
        </div>
      ) : (
        <div role="radiogroup" aria-label="Saved addresses" className="mt-4 space-y-2.5">
          {addresses.map((address) => {
            const checked = selectedId === address.id;
            return (
              <label
                key={address.id}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-[4px] border px-4 py-3.5 transition-colors duration-150",
                  checked
                    ? "border-sage bg-sage-soft/35"
                    : "border-line bg-surface hover:border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="delivery_address"
                  value={address.id}
                  checked={checked}
                  onChange={() => onSelect(address.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                    checked
                      ? "border-sage bg-sage"
                      : "border-line-strong bg-surface",
                  )}
                >
                  {checked ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-surface" />
                  ) : null}
                </span>

                <div className="min-w-0 flex-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink">
                      {address.full_name}
                    </span>
                    {address.is_default ? (
                      <Badge variant="sage">Default</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {[
                      address.line1,
                      address.line2,
                      address.landmark ? `Landmark: ${address.landmark}` : null,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {address.city}, {address.state} — {address.pincode}
                  </p>
                  <p className="mt-1 text-xs text-ink-subtle">{address.phone}</p>
                </div>
              </label>
            );
          })}
        </div>
      )}
    </section>
  );
}
