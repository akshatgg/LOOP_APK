import { apiFetch } from "./client";
import type { AddressIn, AddressOut } from "@/lib/types";

export function getAddresses(signal?: AbortSignal): Promise<AddressOut[]> {
  return apiFetch<AddressOut[]>("/me/addresses", { signal });
}

export function createAddress(payload: AddressIn): Promise<AddressOut> {
  return apiFetch<AddressOut>("/me/addresses", {
    method: "POST",
    body: payload,
  });
}

export function updateAddress(
  addressId: string,
  payload: AddressIn,
): Promise<AddressOut> {
  return apiFetch<AddressOut>(`/me/addresses/${addressId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteAddress(addressId: string): Promise<void> {
  return apiFetch<void>(`/me/addresses/${addressId}`, {
    method: "DELETE",
  });
}
