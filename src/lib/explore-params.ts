import type {
  ConditionGrade,
  Meta,
  ProductSort,
  ProductsQuery,
} from "@/lib/types";

export interface ExploreFilters {
  q: string;
  category: string;
  brand: string;
  size: string;
  min_price: string;
  max_price: string;
  condition: ConditionGrade[];
  style: string[];
  colour: string[];
  city: string;
  sort: ProductSort;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  q: "",
  category: "",
  brand: "",
  size: "",
  min_price: "",
  max_price: "",
  condition: [],
  style: [],
  colour: [],
  city: "",
  sort: "newest",
};

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Recently listed" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Popular" },
];

export const PRICE_PRESETS: {
  id: string;
  label: string;
  min: string;
  max: string;
}[] = [
  { id: "under-499", label: "Under ₹499", min: "", max: "499" },
  { id: "500-999", label: "₹500–999", min: "500", max: "999" },
  { id: "1000-2499", label: "₹1,000–2,499", min: "1000", max: "2499" },
  { id: "2500-plus", label: "₹2,500+", min: "2500", max: "" },
];

const VALID_SORTS = new Set<ProductSort>([
  "newest",
  "price_asc",
  "price_desc",
  "popular",
]);

const VALID_CONDITIONS = new Set<ConditionGrade>([
  "new_with_tags",
  "like_new",
  "gently_used",
  "used",
]);

export function parseExploreFilters(
  searchParams: Pick<URLSearchParams, "get" | "getAll">,
): ExploreFilters {
  const rawSort = searchParams.get("sort") ?? "newest";
  const sort: ProductSort = VALID_SORTS.has(rawSort as ProductSort)
    ? (rawSort as ProductSort)
    : "newest";

  const conditions = searchParams
    .getAll("condition")
    .filter((c): c is ConditionGrade =>
      VALID_CONDITIONS.has(c as ConditionGrade),
    );

  return {
    q: searchParams.get("q") ?? "",
    category: searchParams.get("category") ?? "",
    brand: searchParams.get("brand") ?? "",
    size: searchParams.get("size") ?? "",
    min_price: searchParams.get("min_price") ?? "",
    max_price: searchParams.get("max_price") ?? "",
    condition: Array.from(new Set(conditions)),
    style: Array.from(new Set(searchParams.getAll("style").filter(Boolean))),
    colour: Array.from(new Set(searchParams.getAll("colour").filter(Boolean))),
    city: searchParams.get("city") ?? "",
    sort,
  };
}

export function serializeExploreFilters(filters: ExploreFilters): string {
  const params = new URLSearchParams();

  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.size) params.set("size", filters.size);
  if (filters.min_price.trim()) params.set("min_price", filters.min_price.trim());
  if (filters.max_price.trim()) params.set("max_price", filters.max_price.trim());

  for (const cond of filters.condition) {
    params.append("condition", cond);
  }
  for (const st of filters.style) {
    params.append("style", st);
  }
  for (const col of filters.colour) {
    params.append("colour", col);
  }
  if (filters.city.trim()) params.set("city", filters.city.trim());
  if (filters.sort && filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }

  return params.toString();
}

export function filtersToApiQuery(
  filters: ExploreFilters,
  page: number,
  pageSize = 24,
): ProductsQuery {
  const minNum = filters.min_price ? Number(filters.min_price) : undefined;
  const maxNum = filters.max_price ? Number(filters.max_price) : undefined;

  return {
    q: filters.q.trim() || undefined,
    category: filters.category || undefined,
    brand: filters.brand || undefined,
    size: filters.size || undefined,
    min_price:
      minNum !== undefined && Number.isFinite(minNum) && minNum >= 0
        ? minNum
        : undefined,
    max_price:
      maxNum !== undefined && Number.isFinite(maxNum) && maxNum >= 0
        ? maxNum
        : undefined,
    condition: filters.condition.length > 0 ? filters.condition : undefined,
    style: filters.style.length > 0 ? filters.style : undefined,
    colour: filters.colour.length > 0 ? filters.colour : undefined,
    city: filters.city.trim() || undefined,
    sort: filters.sort,
    page,
    page_size: pageSize,
  };
}

export interface ActiveFilterChip {
  key: string;
  label: string;
  onRemove: (current: ExploreFilters) => ExploreFilters;
}

export function getActiveFilterChips(
  filters: ExploreFilters,
  meta: Meta | null | undefined,
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.q.trim()) {
    chips.push({
      key: "q",
      label: `Search: "${filters.q.trim()}"`,
      onRemove: (f) => ({ ...f, q: "" }),
    });
  }

  if (filters.category) {
    const label =
      meta?.categories.find((c) => c.slug === filters.category)?.name ??
      filters.category;
    chips.push({
      key: `category-${filters.category}`,
      label: `Category: ${label}`,
      onRemove: (f) => ({ ...f, category: "", size: "" }),
    });
  }

  if (filters.brand) {
    const label =
      meta?.brands_popular.find((b) => b.slug === filters.brand)?.name ??
      filters.brand;
    chips.push({
      key: `brand-${filters.brand}`,
      label: `Brand: ${label}`,
      onRemove: (f) => ({ ...f, brand: "" }),
    });
  }

  if (filters.size) {
    chips.push({
      key: `size-${filters.size}`,
      label: `Size: ${filters.size}`,
      onRemove: (f) => ({ ...f, size: "" }),
    });
  }

  if (filters.min_price || filters.max_price) {
    const priceLabel =
      filters.min_price && filters.max_price
        ? `₹${filters.min_price}–₹${filters.max_price}`
        : filters.min_price
          ? `₹${filters.min_price}+`
          : `Under ₹${filters.max_price}`;
    chips.push({
      key: "price",
      label: priceLabel,
      onRemove: (f) => ({ ...f, min_price: "", max_price: "" }),
    });
  }

  for (const cond of filters.condition) {
    const label =
      meta?.conditions.find((c) => c.value === cond)?.label ??
      cond.replaceAll("_", " ");
    chips.push({
      key: `condition-${cond}`,
      label,
      onRemove: (f) => ({
        ...f,
        condition: f.condition.filter((item) => item !== cond),
      }),
    });
  }

  for (const st of filters.style) {
    const label = meta?.styles.find((s) => s.value === st)?.label ?? st;
    chips.push({
      key: `style-${st}`,
      label: `Style: ${label}`,
      onRemove: (f) => ({
        ...f,
        style: f.style.filter((item) => item !== st),
      }),
    });
  }

  for (const col of filters.colour) {
    const label = meta?.colours.find((c) => c.value === col)?.label ?? col;
    chips.push({
      key: `colour-${col}`,
      label: `Colour: ${label}`,
      onRemove: (f) => ({
        ...f,
        colour: f.colour.filter((item) => item !== col),
      }),
    });
  }

  if (filters.city.trim()) {
    chips.push({
      key: `city-${filters.city}`,
      label: `City: ${filters.city.trim()}`,
      onRemove: (f) => ({ ...f, city: "" }),
    });
  }

  return chips;
}
