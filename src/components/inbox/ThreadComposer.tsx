"use client";

import type { FormEvent } from "react";
import { AlertTriangle, Camera, Ruler, Send, Tag } from "lucide-react";
import type { ConversationKind } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

export interface ThreadComposerProps {
  draft: string;
  onDraftChange: (value: string) => void;
  warning: string | null;
  onDismissWarning: () => void;
  sendError: unknown;
  isBuyer: boolean;
  hasProductPrice: boolean;
  productActive: boolean;
  hasPendingOffer: boolean;
  sending: boolean;
  sendingText: boolean;
  onSend: (payload: { body: string; kind: ConversationKind }) => void;
  onOpenOffer: () => void;
}

export function ThreadComposer({
  draft,
  onDraftChange,
  warning,
  onDismissWarning,
  sendError,
  isBuyer,
  hasProductPrice,
  productActive,
  hasPendingOffer,
  sending,
  sendingText,
  onSend,
  onOpenOffer,
}: ThreadComposerProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    onSend({ body: trimmed, kind: "text" });
  };

  const handleQuickPrompt = (
    kind: "photo_request" | "size_question",
    fallbackBody: string,
  ) => {
    if (sending) return;
    const body = draft.trim() || fallbackBody;
    onSend({ body, kind });
  };

  return (
    <div className="border-t border-line bg-surface px-4 py-3 sm:px-5">
      {warning ? (
        <div
          role="alert"
          className="mb-3 flex items-start justify-between gap-2 rounded-[4px] border border-warning/35 bg-warning/10 px-3 py-2 text-xs text-warning"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p className="leading-relaxed text-ink">{warning}</p>
          </div>
          <button
            type="button"
            onClick={onDismissWarning}
            className="shrink-0 text-xs font-medium text-ink-muted hover:text-ink"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <ApiErrorAlert error={sendError} className="mb-3" />

      {isBuyer ? (
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          {hasProductPrice ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={hasPendingOffer || !productActive || sending}
              onClick={onOpenOffer}
              className="min-h-9 px-3 text-xs"
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Make an offer
            </Button>
          ) : null}

          <Button
            variant="secondary"
            size="sm"
            disabled={sending}
            onClick={() =>
              handleQuickPrompt(
                "photo_request",
                "Hi, could you share a few more photos of this piece?",
              )
            }
            className="min-h-9 px-3 text-xs"
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            Ask for more photos
          </Button>

          <Button
            variant="secondary"
            size="sm"
            disabled={sending}
            onClick={() =>
              handleQuickPrompt(
                "size_question",
                "Hi, could you confirm the sizing and flat measurements?",
              )
            }
            className="min-h-9 px-3 text-xs"
          >
            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
            Ask about sizing
          </Button>

          {hasPendingOffer ? (
            <span className="text-[11px] text-ink-subtle">
              An offer is currently pending
            </span>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <Textarea
          rows={2}
          maxLength={2000}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder="Write a message..."
          aria-label="Message"
          className="min-h-11 flex-1 resize-none py-2"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              const trimmed = draft.trim();
              if (trimmed && !sending) {
                onSend({ body: trimmed, kind: "text" });
              }
            }
          }}
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={sendingText}
          disabled={!draft.trim() || sending}
          aria-label="Send message"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}
