"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Search, X } from "lucide-react";
import { searchBrands } from "@/lib/api/catalog";
import { cn } from "@/lib/cn";
import type { BrandOption } from "@/lib/types";
import { Input } from "@/components/ui/Input";

export interface BrandFilterSectionProps {
  inputId: string;
  selectedSlug: string;
  popularBrands: BrandOption[];
  onSelect: (slug: string) => void;
}

export function BrandFilterSection({
  inputId,
  selectedSlug,
  popularBrands,
  onSelect,
}: BrandFilterSectionProps) {
  const [brandInput, setBrandInput] = useState("");
  const [debouncedBrand, setDebouncedBrand] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedBrand(brandInput.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [brandInput]);

  const { data: brandResults = [] } = useQuery({
    queryKey: ["brands", debouncedBrand],
    queryFn: ({ signal }) => searchBrands(debouncedBrand, signal),
    enabled: debouncedBrand.length >= 1,
    staleTime: 60_000,
    retry: false,
  });

  const brandOptions = useMemo(() => {
    if (debouncedBrand.length >= 1) return brandResults;
    return popularBrands;
  }, [brandResults, debouncedBrand, popularBrands]);

  const activeBrandLabel = useMemo(() => {
    if (!selectedSlug) return "";
    const match =
      brandResults.find((b) => b.slug === selectedSlug) ??
      popularBrands.find((b) => b.slug === selectedSlug);
    return match?.name ?? selectedSlug;
  }, [brandResults, popularBrands, selectedSlug]);

  return (
    <div className="space-y-2 border-t border-line pt-5">
      <label htmlFor={inputId} className="block text-sm font-medium text-ink">
        Brand
      </label>

      {selectedSlug ? (
        <div className="flex items-center justify-between gap-2 rounded-[4px] border border-sage bg-sage-soft/45 px-3 py-2 text-sm text-ink">
          <span className="truncate font-medium">{activeBrandLabel}</span>
          <button
            type="button"
            onClick={() => onSelect("")}
            aria-label="Clear brand filter"
            className="flex h-7 w-7 items-center justify-center rounded-[4px] text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
        />
        <Input
          id={inputId}
          value={brandInput}
          onChange={(e) => setBrandInput(e.target.value)}
          placeholder="Search brand..."
          className="pl-9"
        />
      </div>

      {brandOptions.length > 0 ? (
        <div className="max-h-40 space-y-1 overflow-y-auto pt-1">
          {brandOptions.slice(0, 8).map((brand) => {
            const active = selectedSlug === brand.slug;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => {
                  onSelect(active ? "" : brand.slug);
                  setBrandInput("");
                }}
                className={cn(
                  "flex min-h-9 w-full items-center justify-between rounded-[4px] px-2.5 py-1.5 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                  active
                    ? "bg-sage-soft/60 font-medium text-ink"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                )}
              >
                <span className="truncate">{brand.name}</span>
                {active ? <Check className="h-3.5 w-3.5 text-sage" /> : null}
              </button>
            );
          })}
        </div>
      ) : debouncedBrand.length >= 1 ? (
        <p className="text-xs text-ink-subtle">No matching brands found.</p>
      ) : null}
    </div>
  );
}
