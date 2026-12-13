import { apiFetch } from "./client";
import type { ProductCard, WishlistToggleResponse } from "@/lib/types";

export function toggleWishlist(
  productId: string,
  wishlisted: boolean,
): Promise<WishlistToggleResponse> {
  return apiFetch<WishlistToggleResponse>(`/products/${productId}/wishlist`, {
    method: wishlisted ? "POST" : "DELETE",
  });
}

export function getWishlist(signal?: AbortSignal): Promise<ProductCard[]> {
  return apiFetch<ProductCard[]>("/me/wishlist", { signal });
}
