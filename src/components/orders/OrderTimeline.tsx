import { Check, Circle, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { ShipmentOut, TimelineStep } from "@/lib/types";

function sourceLabel(source: string): string {
  switch (source) {
    case "seller":
      return "Seller";
    case "simulator":
      return "Simulated courier update";
    default:
      return "Courier";
  }
}

export interface OrderTimelineProps {
  status: string;
  cancelReason: string | null;
  cancelledAt: string | null;
  timeline: TimelineStep[];
  shipment: ShipmentOut | null;
}

export function OrderTimeline({
  status,
  cancelReason,
  cancelledAt,
  timeline,
  shipment,
}: OrderTimelineProps) {
  if (status === "cancelled") {
    return (
      <section
        aria-label="Order status"
        className="rounded-[8px] border border-danger/30 bg-danger/5 p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <XCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-danger"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-serif text-xl font-normal text-ink">
              Order cancelled
            </h2>
            {cancelledAt ? (
              <p className="mt-0.5 text-xs text-ink-muted">
                {formatDateTime(cancelledAt)}
              </p>
            ) : null}
            {cancelReason ? (
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Reason: {cancelReason}
              </p>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">
                This order was cancelled and any payment held has been refunded.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Tracking timeline"
      className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-normal text-ink">
          Delivery tracking
        </h2>
        {shipment?.awb_code ? (
          <span className="text-xs font-medium text-ink-muted">
            {[shipment.courier_name, `AWB ${shipment.awb_code}`]
              .filter(Boolean)
              .join(" · ")}
          </span>
        ) : null}
      </div>

      {status === "pending_payment" ? (
        <p className="mt-3 text-sm text-ink-muted">
          Tracking starts once payment is completed.
        </p>
      ) : timeline.length > 0 ? (
        <ol className="mt-5 space-y-0">
          {timeline.map((step, index) => {
            const isLast = index === timeline.length - 1;
            return (
              <li key={step.status} className="relative flex gap-3.5 pb-5 last:pb-0">
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-[11px] top-6 bottom-0 w-px",
                      step.done ? "bg-sage" : "bg-line",
                    )}
                  />
                ) : null}

                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                    step.current
                      ? "border-sage bg-sage text-surface ring-4 ring-sage-soft/70"
                      : step.done
                        ? "border-sage bg-sage text-surface"
                        : "border-line-strong bg-surface text-ink-subtle",
                  )}
                >
                  {step.done ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
                  ) : (
                    <Circle className="h-2 w-2 fill-current" />
                  )}
                </span>

                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p
                      className={cn(
                        "text-sm",
                        step.current
                          ? "font-semibold text-ink"
                          : step.done
                            ? "font-medium text-ink"
                            : "text-ink-subtle",
                      )}
                    >
                      {step.label}
                    </p>
                    {step.at ? (
                      <span className="text-xs text-ink-muted">
                        {formatDateTime(step.at)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}

      {shipment ? (
        <div className="mt-5 border-t border-line pt-4 space-y-3">
          {!shipment.awb_code ? (
            <p className="text-xs text-ink-muted">
              Tracking number appears once a courier is assigned.
            </p>
          ) : null}

          {shipment.events.length > 0 ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                Shipment updates
              </p>
              <ul className="mt-2.5 space-y-2.5">
                {shipment.events.map((event, idx) => (
                  <li
                    key={`${event.status}-${event.at}-${idx}`}
                    className="rounded-[4px] border border-line bg-background/60 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-ink">
                        {sourceLabel(event.source)}
                      </span>
                      <span className="text-ink-subtle">
                        {formatDateTime(event.at)}
                      </span>
                    </div>
                    {event.note ? (
                      <p className="mt-1 text-ink-muted">{event.note}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {shipment.is_simulated ? (
            <p className="text-xs text-ink-subtle">
              Courier updates are simulated in this preview.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
