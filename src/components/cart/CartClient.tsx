"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import { getCart, removeFromCart } from "@/lib/api/cart";
import { useAuth } from "@/lib/auth";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { CartGroupCard } from "./CartGroupCard";

export function CartClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/cart");
    }
  }, [authLoading, user, router]);

  const {
    data: cart,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["cart", user?.id],
    queryFn: ({ signal }) => getCart(signal),
    enabled: Boolean(user),
    refetchOnWindowFocus: true,
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => removeFromCart(productId),
    onMutate: (productId) => {
      setActionError(null);
      setRemovingId(productId);
    },
    onSuccess: (nextCart) => {
      if (user) {
        queryClient.setQueryData(["cart", user.id], nextCart);
      }
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast({ title: "Removed from bag", tone: "neutral" });
    },
    onError: (err) => {
      setActionError(err);
    },
    onSettled: () => {
      setRemovingId(null);
    },
  });

  if (authLoading || !user) {
    return (
      <Container className="py-10">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="mt-6 h-56 w-full rounded-[8px]" />
      </Container>
    );
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
          Your bag
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Each seller packs and ships their own parcel. Check out one seller at
          a time.
        </p>
      </div>

      <ApiErrorAlert error={actionError} className="mb-4" />

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <Skeleton key={idx} className="h-56 w-full rounded-[8px]" />
          ))}
        </div>
      ) : isError ? (
        <div className="space-y-4">
          <ApiErrorAlert error={error} fallbackMessage="Could not load your bag." />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : !cart || cart.groups.length === 0 ? (
        <EmptyState
          title="Your bag is empty"
          description="Pieces on LOOP are one-off items from real wardrobes. Find something you love in Explore."
          icon={<ShoppingBag className="h-5 w-5" />}
          action={
            <Link
              href="/explore"
              className={buttonClasses({ variant: "primary" })}
            >
              Explore pieces
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {cart.groups.map((group) => (
            <CartGroupCard
              key={group.seller.id}
              group={group}
              removingProductId={removingId}
              onRemoveItem={(productId) => removeMutation.mutate(productId)}
            />
          ))}
        </div>
      )}
    </Container>
  );
}
