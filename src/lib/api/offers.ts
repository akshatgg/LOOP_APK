import { apiFetch } from "./client";
import type { OfferOut, OfferWithProductOut } from "@/lib/types";

export function acceptOffer(offerId: string): Promise<OfferOut> {
  return apiFetch<OfferOut>(`/offers/${offerId}/accept`, { method: "POST" });
}

export function rejectOffer(offerId: string): Promise<OfferOut> {
  return apiFetch<OfferOut>(`/offers/${offerId}/reject`, { method: "POST" });
}

export function counterOffer(
  offerId: string,
  amountPaise: number,
): Promise<OfferOut> {
  return apiFetch<OfferOut>(`/offers/${offerId}/counter`, {
    method: "POST",
    body: { amount_paise: amountPaise },
  });
}

export function withdrawOffer(offerId: string): Promise<OfferOut> {
  return apiFetch<OfferOut>(`/offers/${offerId}/withdraw`, {
    method: "POST",
  });
}

export function getMyOffers(
  signal?: AbortSignal,
): Promise<OfferWithProductOut[]> {
  return apiFetch<OfferWithProductOut[]>("/me/offers", { signal });
}

export function getSellerOffers(
  signal?: AbortSignal,
): Promise<OfferWithProductOut[]> {
  return apiFetch<OfferWithProductOut[]>("/seller/offers", { signal });
}
