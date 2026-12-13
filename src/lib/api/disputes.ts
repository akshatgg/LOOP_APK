import { apiFetch } from "./client";
import type { DisputeOut, DisputeSummaryOut } from "@/lib/types";

export function openDispute(
  orderId: string,
  payload: { reason: string; description: string },
): Promise<DisputeOut> {
  return apiFetch<DisputeOut>(`/orders/${orderId}/disputes`, {
    method: "POST",
    body: payload,
  });
}

export function getMyDisputes(
  signal?: AbortSignal,
): Promise<DisputeSummaryOut[]> {
  return apiFetch<DisputeSummaryOut[]>("/me/disputes", { signal });
}

export function getDispute(
  disputeId: string,
  signal?: AbortSignal,
): Promise<DisputeOut> {
  return apiFetch<DisputeOut>(`/disputes/${disputeId}`, { signal });
}

export function addDisputeEvidence(
  disputeId: string,
  payload: { file?: File | null; note?: string | null },
): Promise<DisputeOut> {
  const formData = new FormData();
  if (payload.file) {
    formData.append("file", payload.file);
  }
  if (payload.note && payload.note.trim()) {
    formData.append("note", payload.note.trim());
  }
  return apiFetch<DisputeOut>(`/disputes/${disputeId}/evidence`, {
    method: "POST",
    formData,
  });
}
