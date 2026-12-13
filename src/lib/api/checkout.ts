import { apiFetch } from "./client";
import type {
  CheckoutIn,
  CheckoutOut,
  OrderOut,
  QuoteIn,
  QuoteOut,
  SimulatePaymentIn,
} from "@/lib/types";

export function getCheckoutQuote(
  payload: QuoteIn,
  signal?: AbortSignal,
): Promise<QuoteOut> {
  return apiFetch<QuoteOut>("/checkout/quote", {
    method: "POST",
    body: payload,
    signal,
  });
}

export function placeOrder(payload: CheckoutIn): Promise<CheckoutOut> {
  return apiFetch<CheckoutOut>("/checkout", {
    method: "POST",
    body: payload,
  });
}

export function simulatePayment(
  paymentId: string,
  payload: SimulatePaymentIn,
): Promise<OrderOut> {
  return apiFetch<OrderOut>(`/payments/${paymentId}/simulate`, {
    method: "POST",
    body: payload,
  });
}
