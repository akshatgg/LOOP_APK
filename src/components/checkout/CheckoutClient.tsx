"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CreditCard } from "lucide-react";
import { getAddresses } from "@/lib/api/addresses";
import { getMeta } from "@/lib/api/catalog";
import { getCheckoutQuote, placeOrder } from "@/lib/api/checkout";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import type { Option, PaymentMethod } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { AddressFormModal } from "./AddressFormModal";
import { AddressSection } from "./AddressSection";
import { CheckoutQuoteErrorView } from "./CheckoutErrorView";
import { CheckoutSummary } from "./CheckoutSummary";

const PAYMENT_OPTIONS: Option[] = [
  {
    value: "upi",
    label: "UPI",
    description: "Google Pay, PhonePe, Paytm, or any UPI app",
  },
  {
    value: "card",
    label: "Card",
    description: "Debit or credit card (Visa, Mastercard, RuPay)",
  },
  {
    value: "netbanking",
    label: "Net banking",
    description: "Pay directly from supported Indian banks",
  },
];

export function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const rawItems = searchParams.get("items") ?? "";
  const offerId = searchParams.get("offer") || null;

  const productIds = useMemo(
    () =>
      rawItems
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    [rawItems],
  );

  const [manualAddressId, setManualAddressId] = useState<string | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [submitError, setSubmitError] = useState<unknown>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      const qs = searchParams.toString();
      const target = qs ? `/checkout?${qs}` : "/checkout";
      router.replace(`/login?next=${encodeURIComponent(target)}`);
    }
  }, [authLoading, user, router, searchParams]);

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const {
    data: quote,
    isLoading: quoteLoading,
    isError: quoteIsError,
    error: quoteError,
    refetch: refetchQuote,
  } = useQuery({
    queryKey: ["checkout-quote", productIds, offerId, user?.id],
    queryFn: ({ signal }) =>
      getCheckoutQuote({ product_ids: productIds, offer_id: offerId }, signal),
    enabled: Boolean(user) && productIds.length > 0,
    retry: false,
  });

  const {
    data: addresses = [],
    isLoading: addressesLoading,
    isError: addressesIsError,
    error: addressesError,
    refetch: refetchAddresses,
  } = useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: ({ signal }) => getAddresses(signal),
    enabled: Boolean(user),
  });

  const selectedAddressId = useMemo(() => {
    if (
      manualAddressId &&
      addresses.some((address) => address.id === manualAddressId)
    ) {
      return manualAddressId;
    }
    return (
      addresses.find((address) => address.is_default)?.id ??
      addresses[0]?.id ??
      null
    );
  }, [addresses, manualAddressId]);

  const placeOrderMutation = useMutation({
    mutationFn: () => {
      if (!selectedAddressId) {
        throw new Error("Select a delivery address first.");
      }
      return placeOrder({
        product_ids: productIds,
        address_id: selectedAddressId,
        payment_method: paymentMethod,
        offer_id: offerId,
      });
    },
    onMutate: () => setSubmitError(null),
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      router.push(
        `/checkout/pay/${encodeURIComponent(res.order.id)}?payment=${encodeURIComponent(res.payment.id)}`,
      );
    },
    onError: (err) => setSubmitError(err),
  });

  if (authLoading || !user) {
    return (
      <Container className="py-10">
        <Skeleton className="h-9 w-48" />
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-[8px] lg:col-span-7" />
          <Skeleton className="h-72 rounded-[8px] lg:col-span-5" />
        </div>
      </Container>
    );
  }

  if (productIds.length === 0) {
    return (
      <Container className="py-10">
        <EmptyState
          title="Nothing selected for checkout"
          description="Choose a piece or a seller's parcel from your bag to start checkout."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/cart" className={buttonClasses({ variant: "primary" })}>
                Go to bag
              </Link>
              <Link
                href="/explore"
                className={buttonClasses({ variant: "secondary" })}
              >
                Explore pieces
              </Link>
            </div>
          }
        />
      </Container>
    );
  }

  if (quoteLoading) {
    return (
      <Container className="py-10">
        <Skeleton className="h-9 w-48" />
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-[8px] lg:col-span-7" />
          <Skeleton className="h-80 rounded-[8px] lg:col-span-5" />
        </div>
      </Container>
    );
  }

  if (quoteIsError) {
    return (
      <CheckoutQuoteErrorView
        error={quoteError}
        onRetry={() => void refetchQuote()}
      />
    );
  }

  if (!quote) return null;

  const canPlaceOrder = Boolean(selectedAddressId) && !quoteLoading;

  return (
    <div className="pb-24 md:pb-12">
      <Container className="py-8 sm:py-10">
        <Link
          href="/cart"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to bag
        </Link>

        <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Confirm your delivery address and payment method. Items are held for
          15 minutes once you place the order.
        </p>

        <ApiErrorAlert error={submitError} className="mt-5" />

        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-7">
            <AddressSection
              addresses={addresses}
              isLoading={addressesLoading}
              isError={addressesIsError}
              error={addressesError}
              selectedId={selectedAddressId}
              onSelect={setManualAddressId}
              onRetry={() => void refetchAddresses()}
              onAddNew={() => setAddressModalOpen(true)}
            />

            <section
              aria-label="Payment method"
              className="rounded-[8px] border border-line bg-surface p-5 sm:p-6"
            >
              <div className="flex items-center gap-2">
                <CreditCard
                  className="h-4 w-4 text-ink-muted"
                  aria-hidden="true"
                />
                <h2 className="font-serif text-xl font-normal text-ink">
                  Payment method
                </h2>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Choose how you want to pay on the next step.
              </p>

              <RadioGroup
                name="payment_method"
                ariaLabel="Payment method"
                options={PAYMENT_OPTIONS}
                value={paymentMethod}
                onChange={(val) => setPaymentMethod(val as PaymentMethod)}
                className="mt-4"
              />
            </section>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <CheckoutSummary
              quote={quote}
              canPlaceOrder={canPlaceOrder}
              placingOrder={placeOrderMutation.isPending}
              onPlaceOrder={() => placeOrderMutation.mutate()}
            />
          </div>
        </div>
      </Container>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm md:hidden">
        <div className="flex items-center justify-between gap-4 pb-[env(safe-area-inset-bottom)]">
          <div>
            <p className="text-xs text-ink-muted">Total</p>
            <p className="text-lg font-semibold tabular-nums text-ink">
              {formatINR(quote.total_paise)}
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            loading={placeOrderMutation.isPending}
            disabled={!canPlaceOrder || placeOrderMutation.isPending}
            onClick={() => placeOrderMutation.mutate()}
            className="min-w-40"
          >
            Place order
          </Button>
        </div>
      </div>

      <AddressFormModal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        meta={meta}
        defaultIsDefault={addresses.length === 0}
        onCreated={(created) => {
          setManualAddressId(created.id);
          setAddressModalOpen(false);
          void queryClient.invalidateQueries({ queryKey: ["addresses"] });
          toast({ title: "Address saved", tone: "success" });
        }}
      />
    </div>
  );
}
