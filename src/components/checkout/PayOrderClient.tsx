"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { simulatePayment } from "@/lib/api/checkout";
import { getOrder } from "@/lib/api/orders";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import {
  PaymentCountdown,
  SimulatedPaymentPanel,
} from "./SimulatedPaymentPanel";

export function PayOrderClient({ orderId }: { orderId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const [holdExpired, setHoldExpired] = useState(false);
  const [simulatedFailure, setSimulatedFailure] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      const qs = searchParams.toString();
      const target = qs
        ? `/checkout/pay/${orderId}?${qs}`
        : `/checkout/pay/${orderId}`;
      router.replace(`/login?next=${encodeURIComponent(target)}`);
    }
  }, [authLoading, user, router, orderId, searchParams]);

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["order", orderId, user?.id],
    queryFn: ({ signal }) => getOrder(orderId, signal),
    enabled: Boolean(user),
    retry: false,
  });

  const paymentId = searchParams.get("payment") || order?.payment?.id || "";

  const simulateMutation = useMutation({
    mutationFn: (outcome: "success" | "failure") =>
      simulatePayment(paymentId, { outcome }),
    onMutate: () => setActionError(null),
    onSuccess: async (updatedOrder, outcome) => {
      queryClient.setQueryData(["order", orderId, user?.id], updatedOrder);
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
      await queryClient.invalidateQueries({
        queryKey: ["notifications-unread-count"],
      });

      if (outcome === "success") {
        toast({ title: "Simulated payment completed", tone: "success" });
        router.replace(`/account/orders/${updatedOrder.id}?placed=1`);
      } else {
        setSimulatedFailure(true);
        toast({
          title: "Simulated payment failed",
          description: "No money was charged.",
          tone: "danger",
        });
      }
    },
    onError: (err) => setActionError(err),
  });

  if (authLoading || !user || isLoading) {
    return (
      <Container className="max-w-2xl py-10">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-6 h-72 w-full rounded-[8px]" />
      </Container>
    );
  }

  if (isError || !order) {
    return (
      <Container className="max-w-2xl py-10">
        <ApiErrorAlert
          error={error}
          fallbackMessage="Could not load this order for payment."
        />
        <div className="mt-4 flex gap-3">
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
          <Link
            href="/account/orders"
            className={buttonClasses({ variant: "primary", size: "sm" })}
          >
            Go to orders
          </Link>
        </div>
      </Container>
    );
  }

  const firstItem = order.items[0];
  const itemHref = firstItem ? `/items/${firstItem.product_id}` : "/explore";
  const isSimulated = order.payment?.is_simulated ?? true;
  const isPendingPayment = order.status === "pending_payment";
  const failedState =
    simulatedFailure ||
    (order.status === "cancelled" && order.payment?.status === "failed");

  return (
    <div className="pb-24 md:pb-12">
      <Container className="max-w-2xl py-8 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Order {order.order_number}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
              Complete your order
            </h1>
          </div>
          <Badge variant="outline">{order.status_label}</Badge>
        </div>

        <div className="space-y-5">
          {isPendingPayment ? (
            <PaymentCountdown
              dueBy={order.payment_due_by}
              onExpiredChange={setHoldExpired}
            />
          ) : null}

          <div className="rounded-[8px] border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-ink">
                  {order.items.map((item) => item.title).join(", ")}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Seller: {order.counterpart.display_name} · Method:{" "}
                  {(order.payment?.method ?? "upi").toUpperCase()}
                </p>
              </div>
              <span className="shrink-0 font-serif text-2xl font-normal tabular-nums text-ink">
                {formatINR(order.total_paise)}
              </span>
            </div>
          </div>

          <ApiErrorAlert error={actionError} />

          {failedState ? (
            <div
              role="alert"
              className="rounded-[8px] border border-danger/35 bg-danger/10 p-6"
            >
              <h2 className="font-serif text-xl font-normal text-ink">
                Simulated payment failed
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {order.cancel_reason ||
                  "The simulated payment did not go through, so your item reservation has been released."}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={itemHref}
                  className={buttonClasses({ variant: "primary" })}
                >
                  Back to item
                </Link>
                <Link
                  href="/cart"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  View bag
                </Link>
              </div>
            </div>
          ) : !isPendingPayment ? (
            <div className="rounded-[8px] border border-line bg-surface p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-sage-hover"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-serif text-xl font-normal text-ink">
                    {order.status === "cancelled"
                      ? "This order was cancelled"
                      : "Simulated payment completed"}
                  </h2>
                  {order.cancel_reason ? (
                    <p className="mt-1 text-sm text-ink-muted">
                      {order.cancel_reason}
                    </p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href={`/account/orders/${order.id}`}
                      className={buttonClasses({ variant: "primary" })}
                    >
                      View order
                    </Link>
                    {order.status === "cancelled" ? (
                      <Link
                        href={itemHref}
                        className={buttonClasses({ variant: "secondary" })}
                      >
                        Back to item
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : isSimulated ? (
            <SimulatedPaymentPanel
              holdExpired={holdExpired}
              paymentId={paymentId}
              itemHref={itemHref}
              isPending={simulateMutation.isPending}
              pendingOutcome={simulateMutation.variables}
              onSimulate={(outcome) => simulateMutation.mutate(outcome)}
            />
          ) : (
            <div className="rounded-[8px] border border-line bg-surface p-6">
              <p className="text-sm text-ink-muted">
                Payment provider checkout is not connected in this preview.
              </p>
            </div>
          )}
        </div>
      </Container>

      {isPendingPayment && isSimulated && !holdExpired && !failedState ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm md:hidden">
          <div className="flex items-center justify-between gap-3 pb-[env(safe-area-inset-bottom)]">
            <div>
              <p className="text-xs text-ink-muted">Simulated total</p>
              <p className="text-base font-semibold tabular-nums text-ink">
                {formatINR(order.total_paise)}
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              loading={
                simulateMutation.isPending &&
                simulateMutation.variables === "success"
              }
              disabled={simulateMutation.isPending || !paymentId}
              onClick={() => simulateMutation.mutate("success")}
            >
              Simulate successful payment
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
