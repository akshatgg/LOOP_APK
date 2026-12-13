import { apiFetch } from "./client";
import type { CartOut } from "@/lib/types";

export type CartResponse = CartOut;

export function getCart(signal?: AbortSignal): Promise<CartOut> {
  return apiFetch<CartOut>("/me/cart", { signal });
}

export function addToCart(productId: string): Promise<CartOut> {
  return apiFetch<CartOut>("/me/cart", {
    method: "POST",
    body: { product_id: productId },
  });
}

export function removeFromCart(productId: string): Promise<CartOut> {
  return apiFetch<CartOut>(`/me/cart/${productId}`, {
    method: "DELETE",
  });
}
