import { Check, Circle, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDateTime, formatINR } from "@/lib/format";
import type { DisputeOut, DisputeStatus } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

export function DisputeStepper({ dispute }: { dispute: DisputeOut }) {
  const hasNeedsEvidence =
    dispute.status === "needs_evidence" ||
    dispute.events.some((ev) => ev.to_status === "needs_evidence");

  const steps: { id: DisputeStatus; label: string }[] = [
    { id: "submitted", label: "Submitted" },
    { id: "under_review", label: "Under review" },
    ...(hasNeedsEvidence
      ? [
          {
            id: "needs_evidence" as const,
            label: "Additional evidence required",
          },
        ]
      : []),
    { id: "resolved", label: "Resolved" },
  ];

  const activeIdx = steps.findIndex((s) => s.id === dispute.status);

  return (
    <section
      aria-label="Review status"
      className="rounded-[8px] border border-line bg-surface p-5"
    >
      <ol className="grid gap-3 sm:grid-flow-col sm:auto-cols-fr">
        {steps.map((step, idx) => {
          const done = idx < activeIdx || dispute.status === "resolved";
          const current = idx === activeIdx && dispute.status !== "resolved";
          return (
            <li key={step.id} className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                  done
                    ? "border-sage bg-sage text-surface"
                    : current
                      ? "border-sage bg-sage-soft text-sage-hover"
                      : "border-line-strong bg-surface text-ink-subtle",
                )}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
                ) : (
                  <Circle className="h-2 w-2 fill-current" />
                )}
              </span>
              <span
                className={cn(
                  "text-xs",
                  current || done
                    ? "font-semibold text-ink"
                    : "text-ink-subtle",
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function DisputeResolutionCard({ dispute }: { dispute: DisputeOut }) {
  if (dispute.status !== "resolved" || !dispute.resolution_label) return null;

  return (
    <section
      aria-label="Resolution"
      className="rounded-[8px] border border-sage bg-sage-soft/35 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="h-5 w-5 text-sage-hover"
            aria-hidden="true"
          />
          <h2 className="font-serif text-xl font-normal text-ink">
            Resolution: {dispute.resolution_label}
          </h2>
        </div>
        {dispute.refund_paise && dispute.refund_paise > 0 ? (
          <div className="flex items-center gap-2">
            <span className="font-semibold tabular-nums text-ink">
              {formatINR(dispute.refund_paise)}
            </span>
            {dispute.refund_simulated ? (
              <Badge variant="outline">Simulated refund</Badge>
            ) : null}
          </div>
        ) : null}
      </div>

      {dispute.resolution_note ? (
        <p className="mt-2 text-sm leading-relaxed text-ink">
          {dispute.resolution_note}
        </p>
      ) : null}

      {dispute.resolved_at ? (
        <p className="mt-2 text-xs text-ink-muted">
          Resolved {formatDateTime(dispute.resolved_at)}
        </p>
      ) : null}
    </section>
  );
}
