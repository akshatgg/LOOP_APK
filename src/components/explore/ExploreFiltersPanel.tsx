"use client";

import { useId, useMemo } from "react";
import { getColourSwatchHex } from "@/lib/colours";
import { cn } from "@/lib/cn";
import { PRICE_PRESETS, type ExploreFilters } from "@/lib/explore-params";
import type { ConditionGrade, Meta } from "@/lib/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { BrandFilterSection } from "./BrandFilterSection";

const FALLBACK_CONDITIONS: { value: ConditionGrade; label: string }[] = [
  { value: "new_with_tags", label: "New with tags" },
  { value: "like_new", label: "Like new" },
  { value: "gently_used", label: "Gently used" },
  { value: "used", label: "Used" },
];

const FALLBACK_STYLES = [
  { value: "streetwear", label: "Streetwear" },
  { value: "minimal", label: "Minimal" },
  { value: "vintage", label: "Vintage" },
  { value: "ethnic", label: "Ethnic" },
  { value: "workwear", label: "Workwear" },
  { value: "party", label: "Party" },
];

const FALLBACK_COLOURS = [
  { value: "black", label: "Black" },
  { value: "white", label: "White" },
  { value: "beige", label: "Beige" },
  { value: "brown", label: "Brown" },
  { value: "olive", label: "Olive" },
  { value: "navy", label: "Navy" },
  { value: "maroon", label: "Maroon" },
  { value: "grey", label: "Grey" },
];

const FALLBACK_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free size"];

export interface ExploreFiltersPanelProps {
  filters: ExploreFilters;
  meta: Meta | null | undefined;
  onChange: (next: ExploreFilters) => void;
}

function toggleArrayValue<T extends string>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function ExploreFiltersPanel({
  filters,
  meta,
  onChange,
}: ExploreFiltersPanelProps) {
  const idPrefix = useId();

  const sizeOptions = useMemo(() => {
    if (!meta?.size_options) return FALLBACK_SIZES;
    const selectedCategory = meta.categories.find(
      (c) => c.slug === filters.category,
    );
    if (selectedCategory) {
      const bySlug = meta.size_options[selectedCategory.slug];
      if (bySlug && bySlug.length > 0) return bySlug;
      const byTemplate = meta.size_options[selectedCategory.default_template];
      if (byTemplate && byTemplate.length > 0) return byTemplate;
    }
    const merged = new Set<string>();
    for (const group of Object.values(meta.size_options)) {
      for (const s of group) merged.add(s);
    }
    return merged.size > 0 ? Array.from(merged) : FALLBACK_SIZES;
  }, [filters.category, meta]);

  const conditions = meta?.conditions ?? FALLBACK_CONDITIONS;
  const styles = meta?.styles ?? FALLBACK_STYLES;
  const colours = meta?.colours ?? FALLBACK_COLOURS;
  const launchCities = meta?.launch_cities ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label
          htmlFor={`${idPrefix}-category`}
          className="block text-sm font-medium text-ink"
        >
          Category
        </label>
        <Select
          id={`${idPrefix}-category`}
          value={filters.category}
          onChange={(e) =>
            onChange({ ...filters, category: e.target.value, size: "" })
          }
        >
          <option value="">All categories</option>
          {(meta?.categories ?? []).map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </Select>
      </div>

      <BrandFilterSection
        inputId={`${idPrefix}-brand-search`}
        selectedSlug={filters.brand}
        popularBrands={meta?.brands_popular ?? []}
        onSelect={(brand) => onChange({ ...filters, brand })}
      />

      <div className="space-y-2 border-t border-line pt-5">
        <span className="block text-sm font-medium text-ink">Size</span>
        <div className="flex flex-wrap gap-1.5">
          {sizeOptions.map((size) => {
            const active = filters.size === size;
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({ ...filters, size: active ? "" : size })
                }
                className={cn(
                  "min-h-10 min-w-10 rounded-[4px] border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                  active
                    ? "border-ink bg-ink text-surface"
                    : "border-line-strong bg-surface text-ink hover:border-ink",
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 border-t border-line pt-5">
        <span className="block text-sm font-medium text-ink">Price (INR)</span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={`${idPrefix}-min-price`} className="sr-only">
              Minimum price in rupees
            </label>
            <Input
              id={`${idPrefix}-min-price`}
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min ₹"
              value={filters.min_price}
              onChange={(e) =>
                onChange({ ...filters, min_price: e.target.value })
              }
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-max-price`} className="sr-only">
              Maximum price in rupees
            </label>
            <Input
              id={`${idPrefix}-max-price`}
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max ₹"
              value={filters.max_price}
              onChange={(e) =>
                onChange({ ...filters, max_price: e.target.value })
              }
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active =
              filters.min_price === preset.min &&
              filters.max_price === preset.max;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    ...filters,
                    min_price: active ? "" : preset.min,
                    max_price: active ? "" : preset.max,
                  })
                }
                className={cn(
                  "min-h-9 rounded-[4px] border px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                  active
                    ? "border-ink bg-ink text-surface"
                    : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5 border-t border-line pt-5">
        <span className="block text-sm font-medium text-ink">Condition</span>
        <div className="space-y-0.5">
          {conditions.map((cond) => {
            const value = cond.value as ConditionGrade;
            return (
              <Checkbox
                key={cond.value}
                id={`${idPrefix}-cond-${cond.value}`}
                label={cond.label}
                checked={filters.condition.includes(value)}
                onChange={() =>
                  onChange({
                    ...filters,
                    condition: toggleArrayValue(filters.condition, value),
                  })
                }
              />
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5 border-t border-line pt-5">
        <span className="block text-sm font-medium text-ink">Style</span>
        <div className="space-y-0.5">
          {styles.map((style) => (
            <Checkbox
              key={style.value}
              id={`${idPrefix}-style-${style.value}`}
              label={style.label}
              checked={filters.style.includes(style.value)}
              onChange={() =>
                onChange({
                  ...filters,
                  style: toggleArrayValue(filters.style, style.value),
                })
              }
            />
          ))}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-line pt-5">
        <span className="block text-sm font-medium text-ink">Colour</span>
        <div className="grid grid-cols-2 gap-1.5">
          {colours.map((colour) => {
            const active = filters.colour.includes(colour.value);
            return (
              <button
                key={colour.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    ...filters,
                    colour: toggleArrayValue(filters.colour, colour.value),
                  })
                }
                className={cn(
                  "flex min-h-10 items-center gap-2 rounded-[4px] border px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                  active
                    ? "border-sage bg-sage-soft/50 text-ink"
                    : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-line-strong"
                  style={{ backgroundColor: getColourSwatchHex(colour.value) }}
                />
                <span className="truncate">{colour.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 border-t border-line pt-5">
        <label
          htmlFor={`${idPrefix}-city`}
          className="block text-sm font-medium text-ink"
        >
          City
        </label>
        <Input
          id={`${idPrefix}-city`}
          list={`${idPrefix}-city-list`}
          placeholder="Any city"
          value={filters.city}
          onChange={(e) => onChange({ ...filters, city: e.target.value })}
        />
        {launchCities.length > 0 ? (
          <>
            <datalist id={`${idPrefix}-city-list`}>
              {launchCities.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {launchCities.slice(0, 6).map((city) => {
                const active =
                  filters.city.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange({ ...filters, city: active ? "" : city })
                    }
                    className={cn(
                      "min-h-8 rounded-[4px] border px-2 text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage",
                      active
                        ? "border-ink bg-ink text-surface"
                        : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                    )}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
