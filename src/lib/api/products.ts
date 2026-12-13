import { apiFetch, type QueryParams } from "./client";
import type {
  Collections,
  FitComparisonOut,
  Paginated,
  ProductCard,
  ProductDetailOut,
  ProductsQuery,
} from "@/lib/types";

export function getCollections(): Promise<Collections> {
  return apiFetch<Collections>("/products/collections");
}

export function getProducts(
  query: ProductsQuery = {},
  signal?: AbortSignal,
): Promise<Paginated<ProductCard>> {
  const params: QueryParams = {
    q: query.q,
    category: query.category,
    brand: query.brand,
    size: query.size,
    min_price: query.min_price,
    max_price: query.max_price,
    condition: query.condition,
    style: query.style,
    colour: query.colour,
    city: query.city,
    sort: query.sort,
    page: query.page,
    page_size: query.page_size,
  };
  return apiFetch<Paginated<ProductCard>>("/products", {
    query: params,
    signal,
  });
}

export function getProduct(
  productId: string,
  signal?: AbortSignal,
): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(`/products/${productId}`, { signal });
}

export function getRelatedProducts(
  productId: string,
  signal?: AbortSignal,
): Promise<ProductCard[]> {
  return apiFetch<ProductCard[]>(`/products/${productId}/related`, { signal });
}

export function getProductFit(
  productId: string,
  signal?: AbortSignal,
): Promise<FitComparisonOut> {
  return apiFetch<FitComparisonOut>(`/products/${productId}/fit`, { signal });
}

export function recordProductView(productId: string): Promise<void> {
  return apiFetch<void>(`/products/${productId}/view`, { method: "POST" });
}
