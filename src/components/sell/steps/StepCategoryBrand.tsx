"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { searchBrands } from "@/lib/api/catalog";
import { patchListing } from "@/lib/api/listings";
import { cn } from "@/lib/cn";
import { ETHNIC_TEMPLATE_OPTIONS } from "@/lib/sell-wizard";
import type { BrandOption, Meta, ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { WizardBottomBar } from "../WizardBottomBar";

export interface StepCategoryBrandProps {
  product: ProductDetailOut;
  meta: Meta;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepCategoryBrand({
  product,
  meta,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepCategoryBrandProps) {
  const [categorySlug, setCategorySlug] = useState(
    product.category?.slug ?? "",
  );
  const [brandMode, setBrandMode] = useState<"listed" | "other" | "unbranded">(
    product.brand?.slug === "unbranded"
      ? "unbranded"
      : product.brand_other
        ? "other"
        : "listed",
  );
  const [selectedBrandSlug, setSelectedBrandSlug] = useState(
    product.brand?.slug ?? "",
  );
  const [selectedBrandName, setSelectedBrandName] = useState(
    product.brand?.name ?? "",
  );
  const [brandOther, setBrandOther] = useState(product.brand_other ?? "");
  const [brandQuery, setBrandQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [ethnicTemplate, setEthnicTemplate] = useState(
    product.measurement_template || "top",
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(brandQuery.trim());
    }, 200);
    return () => clearTimeout(timer);
  }, [brandQuery]);

  const { data: searchedBrands = [], isFetching: searchingBrands } = useQuery({
    queryKey: ["brands-search", debouncedQuery],
    queryFn: ({ signal }) => searchBrands(debouncedQuery, signal),
    enabled: debouncedQuery.length > 0,
    staleTime: 60_000,
  });

  const displayedBrands: BrandOption[] =
    debouncedQuery.length > 0 ? searchedBrands : meta.brands_popular;

  const isEthnic = categorySlug === "ethnic-wear";

  const handleSelectListedBrand = (brand: BrandOption) => {
    if (brand.slug === "unbranded") {
      setBrandMode("unbranded");
      setSelectedBrandSlug("unbranded");
      setSelectedBrandName("Unbranded");
      setBrandOther("");
      return;
    }
    setBrandMode("listed");
    setSelectedBrandSlug(brand.slug);
    setSelectedBrandName(brand.name);
    setBrandOther("");
  };

  const handleNext = async () => {
    setValidationError(null);
    setSubmitError(null);

    if (!categorySlug) {
      setValidationError("Choose a category.");
      return;
    }
    if (brandMode === "listed" && !selectedBrandSlug) {
      setValidationError("Choose a brand, 'Unbranded', or 'Brand not listed'.");
      return;
    }
    if (brandMode === "other" && !brandOther.trim()) {
      setValidationError("Enter the brand name.");
      return;
    }

    setSaving(true);
    try {
      const payload: Parameters<typeof patchListing>[1] = {
        category_slug: categorySlug,
      };
      if (brandMode === "unbranded") {
        payload.brand_slug = "unbranded";
      } else if (brandMode === "other") {
        payload.brand_other = brandOther.trim();
      } else {
        payload.brand_slug = selectedBrandSlug;
      }

      if (isEthnic) {
        payload.measurement_template = ethnicTemplate || "top";
      }

      const updated = await patchListing(product.id, payload);
      onProductUpdated(updated);
      onNext();
    } catch (err) {
      setSubmitError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Category &amp; brand
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          This sets the size options and measurement guide for your piece.
        </p>
      </div>

      <ApiErrorAlert error={submitError} />
      {validationError ? <FieldError message={validationError} /> : null}

      {/* Categories */}
      <div>
        <Label required>Category</Label>
        <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {meta.categories.map((cat) => {
            const active = categorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategorySlug(cat.slug);
                  if (cat.slug === "ethnic-wear" && !ethnicTemplate) {
                    setEthnicTemplate("top");
                  }
                }}
                className={cn(
                  "flex min-h-14 flex-col justify-between rounded-[6px] border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                  active
                    ? "border-sage bg-sage-soft/50 text-ink"
                    : "border-line bg-surface text-ink hover:border-line-strong",
                )}
              >
                <span className="text-sm font-medium">{cat.name}</span>
                <span className="text-[11px] text-ink-muted">
                  {cat.is_clothing ? "Clothing" : "Non-clothing"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ethnic wear template picker */}
      {isEthnic ? (
        <div className="rounded-[8px] border border-line bg-surface p-4">
          <Label required>What type of ethnic wear is this?</Label>
          <p className="mt-0.5 text-xs text-ink-muted">
            Choose the measurement set that fits this garment style.
          </p>
          <RadioGroup
            name="ethnic-template"
            options={ETHNIC_TEMPLATE_OPTIONS}
            value={ethnicTemplate}
            onChange={setEthnicTemplate}
            className="mt-3"
          />
        </div>
      ) : null}

      {/* Brand */}
      <div className="space-y-3">
        <Label required>Brand</Label>

        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
          />
          <Input
            type="search"
            value={brandQuery}
            onChange={(e) => setBrandQuery(e.target.value)}
            placeholder="Search brands (e.g. Zara, Fabindia, Uniqlo)..."
            className="pl-9"
          />
        </div>

        {brandMode === "listed" && selectedBrandName ? (
          <p className="text-xs text-ink-muted">
            Selected:{" "}
            <span className="font-medium text-ink">{selectedBrandName}</span>
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {displayedBrands.map((brand) => {
            const active =
              (brandMode === "listed" && selectedBrandSlug === brand.slug) ||
              (brandMode === "unbranded" && brand.slug === "unbranded");
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => handleSelectListedBrand(brand)}
                className={cn(
                  "min-h-10 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                  active
                    ? "border-ink bg-ink text-surface"
                    : "border-line-strong bg-surface text-ink hover:border-ink",
                )}
              >
                {brand.name}
              </button>
            );
          })}

          {searchingBrands ? (
            <span className="self-center text-xs text-ink-muted">
              Searching...
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => {
              setBrandMode("unbranded");
              setSelectedBrandSlug("unbranded");
              setSelectedBrandName("Unbranded");
              setBrandOther("");
            }}
            className={cn(
              "min-h-10 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors duration-150",
              brandMode === "unbranded"
                ? "border-ink bg-ink text-surface"
                : "border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink",
            )}
          >
            Unbranded
          </button>

          <button
            type="button"
            onClick={() => {
              setBrandMode("other");
              setSelectedBrandSlug("");
              setSelectedBrandName("");
            }}
            className={cn(
              "min-h-10 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors duration-150",
              brandMode === "other"
                ? "border-ink bg-ink text-surface"
                : "border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink",
            )}
          >
            Brand not listed
          </button>
        </div>

        {brandMode === "other" ? (
          <div className="pt-1">
            <Label htmlFor="brand-other" required>
              Enter brand or boutique name
            </Label>
            <Input
              id="brand-other"
              value={brandOther}
              maxLength={80}
              onChange={(e) => setBrandOther(e.target.value)}
              placeholder="e.g. Local tailor, Indie label name"
              className="mt-1.5"
            />
          </div>
        ) : null}
      </div>

      <WizardBottomBar
        step={3}
        onBack={onBack}
        onNextClick={() => void handleNext()}
        loading={saving}
        nextLabel={isActiveListing ? "Save & continue" : "Next: Size & colour"}
      />
    </div>
  );
}
