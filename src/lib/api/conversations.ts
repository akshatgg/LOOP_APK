import { apiFetch } from "./client";
import type {
  ConversationDetailOut,
  ConversationKind,
  ConversationSummaryOut,
  OfferOut,
  PostMessageOut,
} from "@/lib/types";

export interface StartConversationPayload {
  product_id: string;
  body?: string | null;
  kind?: ConversationKind;
}

export function startConversation(
  payload: StartConversationPayload,
): Promise<ConversationDetailOut> {
  return apiFetch<ConversationDetailOut>("/conversations", {
    method: "POST",
    body: payload,
  });
}

export function getConversations(
  signal?: AbortSignal,
): Promise<ConversationSummaryOut[]> {
  return apiFetch<ConversationSummaryOut[]>("/conversations", { signal });
}

export function getConversation(
  conversationId: string,
  signal?: AbortSignal,
): Promise<ConversationDetailOut> {
  return apiFetch<ConversationDetailOut>(`/conversations/${conversationId}`, {
    signal,
  });
}

export function postMessage(
  conversationId: string,
  payload: { body: string; kind?: ConversationKind },
): Promise<PostMessageOut> {
  return apiFetch<PostMessageOut>(`/conversations/${conversationId}/messages`, {
    method: "POST",
    body: { kind: payload.kind ?? "text", body: payload.body },
  });
}

export function markConversationRead(conversationId: string): Promise<void> {
  return apiFetch<void>(`/conversations/${conversationId}/read`, {
    method: "POST",
  });
}

export function makeOffer(
  conversationId: string,
  amountPaise: number,
): Promise<OfferOut> {
  return apiFetch<OfferOut>(`/conversations/${conversationId}/offers`, {
    method: "POST",
    body: { amount_paise: amountPaise },
  });
}
