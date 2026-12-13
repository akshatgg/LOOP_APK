import { apiFetch } from "./client";
import type { BrandOption, Meta } from "@/lib/types";

export function getMeta(): Promise<Meta> {
  return apiFetch<Meta>("/meta");
}

export function searchBrands(q: string, signal?: AbortSignal): Promise<BrandOption[]> {
  return apiFetch<BrandOption[]>("/brands", {
    query: { q: q.trim() },
    signal,
  });
}
