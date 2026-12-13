"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getMeta } from "@/lib/api/catalog";
import {
  getConversation,
  markConversationRead,
  postMessage,
} from "@/lib/api/conversations";
import { formatINR } from "@/lib/format";
import type { ConversationKind, OfferOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { ProductImage } from "@/components/product/ProductImage";
import { ThreadComposer } from "./ThreadComposer";
import { ThreadMessages } from "./ThreadMessages";
import { ThreadOfferModal } from "./ThreadOfferModal";

export function ConversationThread({
  conversationId,
}: {
  conversationId: string;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [draft, setDraft] = useState("");
  const [warning, setWarning] = useState<string | null>(null);
  const [sendError, setSendError] = useState<unknown>(null);
  const [offerModalOpen, setOfferModalOpen] = useState(false);

  const lastMarkedMsgIdRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const {
    data: thread,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["conversation", conversationId],
    queryFn: ({ signal }) => getConversation(conversationId, signal),
    refetchInterval: 5_000,
    retry: false,
  });

  const latestMessageId = thread?.messages[thread.messages.length - 1]?.id ?? null;

  useEffect(() => {
    lastMarkedMsgIdRef.current = null;
  }, [conversationId]);

  useEffect(() => {
    if (!thread) return;
    const marker = latestMessageId ?? `empty-${conversationId}`;
    if (lastMarkedMsgIdRef.current === marker) return;
    lastMarkedMsgIdRef.current = marker;

    void markConversationRead(conversationId)
      .then(() => queryClient.invalidateQueries({ queryKey: ["conversations"] }))
      .catch(() => {});
  }, [conversationId, thread, latestMessageId, queryClient]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [latestMessageId]);

  const sendMutation = useMutation({
    mutationFn: (payload: { body: string; kind: ConversationKind }) =>
      postMessage(conversationId, payload),
    onMutate: () => setSendError(null),
    onSuccess: async (res, variables) => {
      const { warning: serverWarning, ...detail } = res;
      queryClient.setQueryData(["conversation", conversationId], detail);
      setWarning(serverWarning ?? null);
      if (variables.kind === "text" || draft.trim() === variables.body) {
        setDraft("");
      }
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (err) => setSendError(err),
  });

  const offersById = useMemo(() => {
    const map = new Map<string, OfferOut>();
    for (const o of thread?.offers ?? []) {
      map.set(o.id, o);
    }
    return map;
  }, [thread]);

  const hasPendingOffer = useMemo(
    () => (thread?.offers ?? []).some((o) => o.status === "pending"),
    [thread],
  );

  if (isLoading) {
    return (
      <div className="flex h-full flex-col space-y-4 p-5">
        <Skeleton className="h-16 w-full rounded-[6px]" />
        <Skeleton className="h-64 w-full rounded-[6px]" />
        <Skeleton className="h-24 w-full rounded-[6px]" />
      </div>
    );
  }

  if (isError || !thread) {
    return (
      <div className="space-y-4 p-5">
        <Link
          href="/inbox"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink md:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to inbox
        </Link>
        <ApiErrorAlert
          error={error}
          fallbackMessage="Could not load this conversation."
        />
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-background/40">
      <div className="border-b border-line bg-surface px-4 py-3 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/inbox"
              aria-label="Back to inbox"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] text-ink-muted hover:bg-surface-muted hover:text-ink md:hidden"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>

            {thread.product ? (
              <Link
                href={`/items/${thread.product.id}`}
                className="group flex min-w-0 items-center gap-3"
              >
                <div className="w-11 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted">
                  <ProductImage
                    src={thread.product.image_url}
                    alt={thread.product.title}
                    aspectClassName="aspect-[4/5]"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink group-hover:text-sage">
                    {thread.product.title}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    {thread.product.price_paise !== null ? (
                      <span className="font-semibold tabular-nums text-ink">
                        {formatINR(thread.product.price_paise)}
                      </span>
                    ) : null}
                    {thread.product.status !== "active" ? (
                      <Badge variant="outline" className="capitalize">
                        {thread.product.status}
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </Link>
            ) : null}
          </div>

          <Link
            href={`/members/${thread.other.id}`}
            className="shrink-0 text-right hover:text-sage"
          >
            <p className="text-sm font-medium text-ink">
              {thread.other.display_name}
            </p>
            {thread.other.city ? (
              <p className="text-xs text-ink-muted">{thread.other.city}</p>
            ) : null}
          </Link>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
        {thread.safety_tip ? (
          <div className="flex items-start gap-2 rounded-[6px] border border-line bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-sage-hover"
              aria-hidden="true"
            />
            <p>{thread.safety_tip}</p>
          </div>
        ) : null}

        <ThreadMessages
          messages={thread.messages}
          offersById={offersById}
          listedPricePaise={thread.product?.price_paise ?? null}
        />
        <div ref={bottomRef} />
      </div>

      <ThreadComposer
        draft={draft}
        onDraftChange={setDraft}
        warning={warning}
        onDismissWarning={() => setWarning(null)}
        sendError={sendError}
        isBuyer={thread.role === "buyer" && Boolean(thread.product)}
        hasProductPrice={thread.product?.price_paise !== null}
        productActive={thread.product?.status === "active"}
        hasPendingOffer={hasPendingOffer}
        sending={sendMutation.isPending}
        sendingText={
          sendMutation.isPending && sendMutation.variables?.kind === "text"
        }
        onSend={(payload) => sendMutation.mutate(payload)}
        onOpenOffer={() => setOfferModalOpen(true)}
      />

      {thread.role === "buyer" &&
      thread.product &&
      thread.product.price_paise !== null ? (
        <ThreadOfferModal
          open={offerModalOpen}
          onClose={() => setOfferModalOpen(false)}
          conversationId={conversationId}
          productTitle={thread.product.title}
          pricePaise={thread.product.price_paise}
          offerMinPercent={meta?.fees.offer_min_percent ?? 50}
          minPricePaise={meta?.fees.min_price_paise ?? 9900}
          onSuccess={() => {
            setOfferModalOpen(false);
            void queryClient.invalidateQueries({
              queryKey: ["conversation", conversationId],
            });
            void queryClient.invalidateQueries({ queryKey: ["conversations"] });
            toast({ title: "Offer sent", tone: "success" });
          }}
        />
      ) : null}
    </div>
  );
}
