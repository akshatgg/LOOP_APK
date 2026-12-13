import { apiFetch } from "./client";
import type {
  DisclosureIn,
  ImageOut,
  ProductDetailOut,
  ProductUpdate,
  SellerListingOut,
  SellerSummaryOut,
} from "@/lib/types";

export function createDraft(): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>("/products", { method: "POST" });
}

export function patchListing(
  productId: string,
  payload: ProductUpdate,
): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(`/products/${productId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function putMeasurements(
  productId: string,
  measurements: Record<string, number | null>,
): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(`/products/${productId}/measurements`, {
    method: "PUT",
    body: { measurements },
  });
}

export function putDisclosures(
  productId: string,
  disclosures: DisclosureIn[],
): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(`/products/${productId}/disclosures`, {
    method: "PUT",
    body: { disclosures },
  });
}

export function uploadListingImage(
  productId: string,
  file: File,
  kind: string,
): Promise<ImageOut> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kind", kind);
  return apiFetch<ImageOut>(`/products/${productId}/images`, {
    method: "POST",
    formData,
  });
}

export function patchListingImage(
  productId: string,
  imageId: string,
  payload: { kind?: string; position?: number },
): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(
    `/products/${productId}/images/${imageId}`,
    {
      method: "PATCH",
      body: payload,
    },
  );
}

export function deleteListingImage(
  productId: string,
  imageId: string,
): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(
    `/products/${productId}/images/${imageId}`,
    {
      method: "DELETE",
    },
  );
}

export function publishListing(productId: string): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(`/products/${productId}/publish`, {
    method: "POST",
  });
}

export function unpublishListing(productId: string): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(`/products/${productId}/unpublish`, {
    method: "POST",
  });
}

export function markListingSold(productId: string): Promise<ProductDetailOut> {
  return apiFetch<ProductDetailOut>(`/products/${productId}/mark-sold`, {
    method: "POST",
  });
}

export function deleteListing(productId: string): Promise<void> {
  return apiFetch<void>(`/products/${productId}`, {
    method: "DELETE",
  });
}

export function getSellerListings(
  status?: "draft" | "active" | "reserved" | "sold" | "removed",
  signal?: AbortSignal,
): Promise<SellerListingOut[]> {
  return apiFetch<SellerListingOut[]>("/seller/listings", {
    query: status ? { status } : undefined,
    signal,
  });
}

export function getSellerSummary(
  signal?: AbortSignal,
): Promise<SellerSummaryOut> {
  return apiFetch<SellerSummaryOut>("/seller/summary", { signal });
}
