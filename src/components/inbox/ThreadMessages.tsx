import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { MessageOut, OfferOut } from "@/lib/types";
import { OfferCard } from "@/components/offers/OfferCard";

function messageKindBadge(kind: string): string | null {
  if (kind === "photo_request") return "Photo request";
  if (kind === "size_question") return "Sizing question";
  return null;
}

export function ThreadMessages({
  messages,
  offersById,
  listedPricePaise,
}: {
  messages: MessageOut[];
  offersById: Map<string, OfferOut>;
  listedPricePaise: number | null;
}) {
  if (messages.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-ink-muted">
        Start the conversation below.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((msg) => {
        if (msg.system) {
          return (
            <p
              key={msg.id}
              className="py-1 text-center text-xs text-ink-subtle"
            >
              {msg.body}
            </p>
          );
        }

        if (msg.kind === "offer" && msg.offer) {
          const liveOffer = offersById.get(msg.offer.id) ?? msg.offer;
          return (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col",
                msg.mine ? "items-end" : "items-start",
              )}
            >
              <div className="w-full max-w-sm">
                <OfferCard
                  offer={liveOffer}
                  listedPricePaise={listedPricePaise}
                />
              </div>
              <span className="mt-1 text-[11px] text-ink-subtle">
                {formatDateTime(msg.at)}
              </span>
            </div>
          );
        }

        const kindTag = messageKindBadge(msg.kind);

        return (
          <div
            key={msg.id}
            className={cn(
              "flex flex-col",
              msg.mine ? "items-end" : "items-start",
            )}
          >
            <div
              className={cn(
                "max-w-[85%] rounded-[8px] px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-md",
                msg.mine
                  ? "bg-ink text-surface"
                  : "border border-line bg-surface text-ink",
              )}
            >
              {kindTag ? (
                <span
                  className={cn(
                    "mb-1 inline-block rounded-[4px] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em]",
                    msg.mine
                      ? "bg-surface/15 text-surface"
                      : "bg-surface-muted text-ink-muted",
                  )}
                >
                  {kindTag}
                </span>
              ) : null}
              <p className="whitespace-pre-wrap break-words">{msg.body}</p>
            </div>
            <span className="mt-1 text-[11px] text-ink-subtle">
              {formatDateTime(msg.at)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
