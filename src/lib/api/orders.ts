import { apiFetch } from "./client";
import type { OrderOut, OrderSummaryOut } from "@/lib/types";

export function getMyOrders(
  status?: string,
  signal?: AbortSignal,
): Promise<OrderSummaryOut[]> {
  return apiFetch<OrderSummaryOut[]>("/me/orders", {
    query: status ? { status } : undefined,
    signal,
  });
}

export function getSellerOrders(
  status?: string,
  signal?: AbortSignal,
): Promise<OrderSummaryOut[]> {
  return apiFetch<OrderSummaryOut[]>("/seller/orders", {
    query: status ? { status } : undefined,
    signal,
  });
}

export function getOrder(
  orderId: string,
  signal?: AbortSignal,
): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}`, { signal });
}

export function cancelOrder(
  orderId: string,
  reason?: string | null,
): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}/cancel`, {
    method: "POST",
    body: reason ? { reason } : {},
  });
}

export function sellerCancelOrder(
  orderId: string,
  reason?: string | null,
): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}/seller-cancel`, {
    method: "POST",
    body: reason ? { reason } : {},
  });
}

export function confirmOrder(orderId: string): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}/confirm`, {
    method: "POST",
  });
}

export function markOrderReady(orderId: string): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}/ready`, {
    method: "POST",
  });
}

export function simulateCourier(orderId: string): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}/simulate-courier`, {
    method: "POST",
  });
}

export function completeOrder(orderId: string): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}/complete`, {
    method: "POST",
  });
}

export function reviewOrder(
  orderId: string,
  payload: { rating: number; body?: string | null },
): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/orders/${orderId}/review`, {
    method: "POST",
    body: payload,
  });
}
