"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, ShieldCheck, Star } from "lucide-react";
import {
  cancelOrder,
  completeOrder,
  confirmOrder,
  getOrder,
  markOrderReady,
  reviewOrder,
  sellerCancelOrder,
  simulateCourier,
} from "@/lib/api/orders";
import { useAuth } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { SellerSubNav } from "@/components/seller/SellerSubNav";
import { CancelOrderModal, ReviewOrderModal } from "./OrderActionModals";
import {
  OrderActionsGroup,
  OrderDeliveryPaymentCards,
  OrderItemsPanel,
} from "./OrderDetailSections";
import { OrderTimeline } from "./OrderTimeline";
import { orderStatusVariant } from "./OrderSummaryRow";

export function OrderDetailClient({
  orderId,
  viewAsSeller = false,
  viewAsAdmin = false,
}: {
  orderId: string;
  viewAsSeller?: boolean;
  viewAsAdmin?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const placedBanner = searchParams.get("placed") === "1";
  const backHref = viewAsAdmin
    ? "/admin/orders"
    : viewAsSeller
      ? "/seller/orders"
      : "/account/orders";
  const useOwnContainer = viewAsSeller;

  const [cancelModalMode, setCancelModalMode] = useState<
    "buyer" | "seller" | null
  >(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);
  const [modalError, setModalError] = useState<unknown>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(
        `/login?next=${encodeURIComponent(`${backHref}/${orderId}`)}`,
      );
    }
  }, [authLoading, user, router, backHref, orderId]);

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

  const refreshOrder = async (message: string) => {
    await queryClient.invalidateQueries({ queryKey: ["order", orderId] });
    await queryClient.invalidateQueries({ queryKey: ["orders"] });
    await queryClient.invalidateQueries({ queryKey: ["seller-summary"] });
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    await queryClient.invalidateQueries({
      queryKey: ["notifications-unread-count"],
    });
    toast({ title: message, tone: "success" });
  };

  const confirmMutation = useMutation({
    mutationFn: () => confirmOrder(orderId),
    onMutate: () => setActionError(null),
    onSuccess: () => void refreshOrder("Order confirmed"),
    onError: (err) => setActionError(err),
  });

  const readyMutation = useMutation({
    mutationFn: () => markOrderReady(orderId),
    onMutate: () => setActionError(null),
    onSuccess: () => void refreshOrder("Marked ready for pickup"),
    onError: (err) => setActionError(err),
  });

  const courierMutation = useMutation({
    mutationFn: () => simulateCourier(orderId),
    onMutate: () => setActionError(null),
    onSuccess: (updated) =>
      void refreshOrder(`Courier updated: ${updated.status_label}`),
    onError: (err) => setActionError(err),
  });

  const completeMutation = useMutation({
    mutationFn: () => completeOrder(orderId),
    onMutate: () => setActionError(null),
    onSuccess: () => void refreshOrder("Order completed"),
    onError: (err) => setActionError(err),
  });

  const cancelMutation = useMutation({
    mutationFn: ({
      mode,
      reason,
    }: {
      mode: "buyer" | "seller";
      reason: string;
    }) =>
      mode === "seller"
        ? sellerCancelOrder(orderId, reason || null)
        : cancelOrder(orderId, reason || null),
    onMutate: () => setModalError(null),
    onSuccess: async () => {
      setCancelModalMode(null);
      await refreshOrder("Order cancelled");
    },
    onError: (err) => setModalError(err),
  });

  const reviewMutation = useMutation({
    mutationFn: (payload: { rating: number; body: string }) =>
      reviewOrder(orderId, {
        rating: payload.rating,
        body: payload.body || null,
      }),
    onMutate: () => setModalError(null),
    onSuccess: async () => {
      setReviewOpen(false);
      await refreshOrder("Review submitted");
    },
    onError: (err) => setModalError(err),
  });

  if (authLoading || !user || isLoading) {
    const skeleton = (
      <div>
        <Skeleton className="h-9 w-56" />
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-[8px] lg:col-span-7" />
          <Skeleton className="h-80 rounded-[8px] lg:col-span-5" />
        </div>
      </div>
    );
    return useOwnContainer ? (
      <Container className="py-10">{skeleton}</Container>
    ) : (
      skeleton
    );
  }

  if (isError || !order) {
    const errView = (
      <div className="max-w-2xl">
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>
        <ApiErrorAlert
          error={error}
          fallbackMessage="Could not load this order."
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void refetch()}
          className="mt-4"
        >
          Try again
        </Button>
      </div>
    );
    return useOwnContainer ? (
      <Container className="max-w-2xl py-10">{errView}</Container>
    ) : (
      errView
    );
  }

  const anyActionPending =
    confirmMutation.isPending ||
    readyMutation.isPending ||
    courierMutation.isPending ||
    completeMutation.isPending;

  const actionProps = {
    order,
    anyPending: anyActionPending,
    confirmPending: confirmMutation.isPending,
    readyPending: readyMutation.isPending,
    courierPending: courierMutation.isPending,
    completePending: completeMutation.isPending,
    onConfirm: () => confirmMutation.mutate(),
    onMarkReady: () => readyMutation.mutate(),
    onSimulateCourier: () => courierMutation.mutate(),
    onComplete: () => completeMutation.mutate(),
    onOpenReview: () => {
      setModalError(null);
      setReviewOpen(true);
    },
    onOpenCancel: (mode: "buyer" | "seller") => {
      setModalError(null);
      setCancelModalMode(mode);
    },
  };

  const inner = (
    <>
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>

        {placedBanner ? (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-[8px] border border-sage bg-sage-soft/45 px-4 py-3.5 text-sm text-ink"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-sage-hover"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">
                {order.payment?.is_simulated
                  ? "Order placed — simulated payment"
                  : "Order placed"}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                We&apos;ve notified the seller. You can follow every delivery
                step right here.
              </p>
            </div>
          </div>
        ) : null}

        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
                Order {order.order_number}
              </h1>
              <Badge variant={orderStatusVariant(order.status)}>
                {order.status_label}
              </Badge>
              {order.is_sample ? <Badge variant="outline">Sample</Badge> : null}
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              {order.placed_at
                ? `Placed ${formatDateTime(order.placed_at)}`
                : `Created ${formatDateTime(order.created_at)}`}{" "}
              · {order.role === "seller" ? "Buyer" : "Seller"}:{" "}
              <Link
                href={`/members/${order.counterpart.id}`}
                className="font-medium text-ink underline underline-offset-4 hover:text-sage"
              >
                {order.counterpart.display_name}
              </Link>
            </p>
          </div>

          {order.dispute_id ? (
            <Link
              href={
                viewAsAdmin
                  ? `/admin/disputes/${order.dispute_id}`
                  : `/disputes/${order.dispute_id}`
              }
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              View buyer-protection report
            </Link>
          ) : null}
        </div>

        <ApiErrorAlert error={actionError} className="mb-5" />

        {order.role === "buyer" &&
        order.status === "delivered" &&
        order.protection_ends_at ? (
          <div className="mb-6 flex items-start gap-3 rounded-[8px] border border-sage/40 bg-sage-soft/35 p-4 text-sm text-ink">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-sage-hover"
              aria-hidden="true"
            />
            <p>
              You have until{" "}
              <strong className="font-semibold">
                {formatDateTime(order.protection_ends_at)}
              </strong>{" "}
              to report a problem.
            </p>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-7">
            <OrderTimeline
              status={order.status}
              cancelReason={order.cancel_reason}
              cancelledAt={order.cancelled_at}
              timeline={order.timeline}
              shipment={order.shipment}
            />

            <OrderItemsPanel order={order} />

            {order.review ? (
              <section
                aria-label="Your review"
                className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
              >
                <h2 className="font-serif text-xl font-normal text-ink">
                  Review
                </h2>
                <div className="mt-2 flex items-center gap-1 text-ink">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4"
                      fill={idx < order.review!.rating ? "currentColor" : "none"}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-2 text-xs text-ink-muted">
                    {order.review.rating} / 5 ·{" "}
                    {formatDateTime(order.review.created_at)}
                  </span>
                </div>
                {order.review.body ? (
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {order.review.body}
                  </p>
                ) : null}
              </section>
            ) : null}
          </div>

          <div className="space-y-5 lg:col-span-5">
            {order.actions.length > 0 ? (
              <section
                aria-label="Order actions"
                className="hidden rounded-[8px] border border-line bg-surface p-5 md:block"
              >
                <h2 className="mb-3 font-serif text-xl font-normal text-ink">
                  Actions
                </h2>
                <OrderActionsGroup {...actionProps} />
              </section>
            ) : null}

            <OrderDeliveryPaymentCards order={order} />
          </div>
        </div>
    </>
  );

  return (
    <div className="pb-24 md:pb-12">
      {!viewAsAdmin && (viewAsSeller || order.role === "seller") ? (
        <SellerSubNav />
      ) : null}

      {useOwnContainer ? (
        <Container className="py-8 sm:py-10">{inner}</Container>
      ) : (
        inner
      )}

      {order.actions.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm md:hidden">
          <div className="pb-[env(safe-area-inset-bottom)]">
            <OrderActionsGroup {...actionProps} mobile />
          </div>
        </div>
      ) : null}

      <CancelOrderModal
        open={cancelModalMode !== null}
        mode={cancelModalMode ?? "buyer"}
        orderNumber={order.order_number}
        pending={cancelMutation.isPending}
        error={modalError}
        onClose={() => setCancelModalMode(null)}
        onConfirm={(reason) =>
          cancelModalMode &&
          cancelMutation.mutate({ mode: cancelModalMode, reason })
        }
      />

      <ReviewOrderModal
        open={reviewOpen}
        sellerName={order.counterpart.display_name}
        pending={reviewMutation.isPending}
        error={modalError}
        onClose={() => setReviewOpen(false)}
        onSubmit={(payload) => reviewMutation.mutate(payload)}
      />
    </div>
  );
}
