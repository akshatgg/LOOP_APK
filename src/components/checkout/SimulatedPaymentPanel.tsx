"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import Link from "next/link";

function formatHoldRemaining(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PaymentCountdown({
  dueBy,
  onExpiredChange,
}: {
  dueBy: string | null;
  onExpiredChange: (expired: boolean) => void;
}) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (!dueBy) return;

    const targetMs = new Date(dueBy).getTime();
    if (Number.isNaN(targetMs)) return;

    const update = () => {
      const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      setRemainingSeconds(diff);
      onExpiredChange(diff <= 0);
    };

    const initialTimer = setTimeout(update, 0);
    const interval = setInterval(update, 1000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [dueBy, onExpiredChange]);

  if (remainingSeconds === null) return null;

  if (remainingSeconds <= 0) {
    return (
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-[4px] border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-medium">Your 15-minute hold has expired</p>
          <p className="mt-0.5 text-xs">
            The item reservation may have been released. Return to the item to
            check availability and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-center gap-2.5 rounded-[4px] border border-line-strong bg-background/70 px-4 py-3 text-sm text-ink"
    >
      <Clock className="h-4 w-4 shrink-0 text-sage-hover" aria-hidden="true" />
      <span>
        Item held for you for{" "}
        <strong className="font-semibold tabular-nums">
          {formatHoldRemaining(remainingSeconds)}
        </strong>
      </span>
    </div>
  );
}

export function SimulatedPaymentPanel({
  holdExpired,
  paymentId,
  itemHref,
  isPending,
  pendingOutcome,
  onSimulate,
}: {
  holdExpired: boolean;
  paymentId: string;
  itemHref: string;
  isPending: boolean;
  pendingOutcome: "success" | "failure" | undefined;
  onSimulate: (outcome: "success" | "failure") => void;
}) {
  return (
    <section
      aria-label="Simulated payment"
      className="rounded-[8px] border-2 border-ink bg-surface p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-2xl font-normal text-ink">
          Simulated payment
        </h2>
        <Badge variant="outline">Preview</Badge>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        This is a preview. No money will be charged and no payment provider is
        contacted.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button
          variant="primary"
          size="lg"
          loading={isPending && pendingOutcome === "success"}
          disabled={isPending || holdExpired || !paymentId}
          onClick={() => onSimulate("success")}
          className="flex-1"
        >
          Simulate successful payment
        </Button>
        <Button
          variant="secondary"
          size="lg"
          loading={isPending && pendingOutcome === "failure"}
          disabled={isPending || holdExpired || !paymentId}
          onClick={() => onSimulate("failure")}
          className="flex-1"
        >
          Simulate failed payment
        </Button>
      </div>

      {holdExpired ? (
        <div className="mt-4">
          <Link
            href={itemHref}
            className={buttonClasses({ variant: "secondary", size: "sm" })}
          >
            Back to item
          </Link>
        </div>
      ) : null}
    </section>
  );
}
