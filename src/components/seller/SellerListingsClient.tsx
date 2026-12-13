"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shirt } from "lucide-react";
import {
  deleteListing,
  getSellerListings,
  markListingSold,
  unpublishListing,
} from "@/lib/api/listings";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import type { SellerListingOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { SellerListingModals } from "./SellerListingModals";
import { SellerListingRow } from "./SellerListingRow";
import { SellerSubNav } from "./SellerSubNav";

type ListingStatusTab = "active" | "draft" | "reserved" | "sold";

const TABS: { id: ListingStatusTab; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "draft", label: "Drafts" },
  { id: "reserved", label: "Reserved" },
  { id: "sold", label: "Sold" },
];

export function SellerListingsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const rawStatus = searchParams.get("status");
  const activeTab: ListingStatusTab =
    rawStatus === "draft" ||
    rawStatus === "reserved" ||
    rawStatus === "sold" ||
    rawStatus === "active"
      ? rawStatus
      : "active";

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const [soldTarget, setSoldTarget] = useState<SellerListingOut | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SellerListingOut | null>(
    null,
  );
  const [modalError, setModalError] = useState<unknown>(null);
  const [modalPending, setModalPending] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(
        `/login?next=${encodeURIComponent(`/seller/listings?status=${activeTab}`)}`,
      );
    }
  }, [authLoading, user, router, activeTab]);

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["seller-listings", activeTab, user?.id],
    queryFn: ({ signal }) => getSellerListings(activeTab, signal),
    enabled: Boolean(user),
  });

  const switchTab = (tab: ListingStatusTab) => {
    setActionError(null);
    router.replace(`/seller/listings?status=${tab}`, { scroll: false });
  };

  const invalidateListings = async () => {
    await queryClient.invalidateQueries({ queryKey: ["seller-listings"] });
    await queryClient.invalidateQueries({ queryKey: ["seller-summary"] });
  };

  const handleUnpublish = async (item: SellerListingOut) => {
    setActionError(null);
    setBusyId(item.id);
    try {
      await unpublishListing(item.id);
      await invalidateListings();
      toast({
        title: "Moved to drafts",
        description: item.title,
        tone: "neutral",
      });
    } catch (err) {
      setActionError(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmSold = async () => {
    if (!soldTarget) return;
    setModalError(null);
    setModalPending(true);
    try {
      await markListingSold(soldTarget.id);
      await invalidateListings();
      toast({
        title: "Marked as sold",
        description: soldTarget.title,
        tone: "success",
      });
      setSoldTarget(null);
    } catch (err) {
      setModalError(err);
    } finally {
      setModalPending(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setModalError(null);
    setModalPending(true);
    try {
      await deleteListing(deleteTarget.id);
      await invalidateListings();
      toast({
        title:
          deleteTarget.status === "draft" ? "Draft deleted" : "Listing removed",
        description: deleteTarget.title,
        tone: "neutral",
      });
      setDeleteTarget(null);
    } catch (err) {
      setModalError(err);
    } finally {
      setModalPending(false);
    }
  };

  if (authLoading || !user) {
    return (
      <Container className="py-10">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="mt-6 h-12 w-full" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-[8px]" />
          ))}
        </div>
      </Container>
    );
  }

  return (
    <div>
      <SellerSubNav />

      <Container className="py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            My listings
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Edit active pieces, finish drafts, or mark items sold elsewhere.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Listing status"
          className="mb-6 flex border-b border-line overflow-x-auto no-scrollbar"
        >
          {TABS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => switchTab(tab.id)}
                className={cn(
                  "min-h-11 shrink-0 border-b-2 px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage",
                  selected
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-muted hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <ApiErrorAlert error={actionError} className="mb-4" />

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-[8px]" />
            ))}
          </div>
        ) : isError ? (
          <div className="space-y-4">
            <ApiErrorAlert
              error={error}
              fallbackMessage="Could not load your listings."
            />
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : listings.length === 0 ? (
          <EmptyState
            title={`No ${activeTab === "draft" ? "draft" : activeTab} listings`}
            description={
              activeTab === "active"
                ? "Publish a listing to make it visible to buyers across India."
                : activeTab === "draft"
                  ? "Any unfinished listings you start will be saved here automatically."
                  : activeTab === "reserved"
                    ? "Items currently in a buyer's checkout appear here."
                    : "Completed and manually marked-sold listings appear here."
            }
            icon={<Shirt className="h-5 w-5" />}
            action={
              activeTab === "active" || activeTab === "draft" ? (
                <Link
                  href="/sell"
                  className={buttonClasses({ variant: "primary" })}
                >
                  List an item
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="space-y-3">
            {listings.map((item) => (
              <SellerListingRow
                key={item.id}
                item={item}
                busy={busyId === item.id}
                onUnpublish={(target) => void handleUnpublish(target)}
                onRequestMarkSold={(target) => {
                  setModalError(null);
                  setSoldTarget(target);
                }}
                onRequestDelete={(target) => {
                  setModalError(null);
                  setDeleteTarget(target);
                }}
              />
            ))}
          </ul>
        )}
      </Container>

      <SellerListingModals
        soldTarget={soldTarget}
        deleteTarget={deleteTarget}
        modalError={modalError}
        modalPending={modalPending}
        onCloseSold={() => setSoldTarget(null)}
        onConfirmSold={() => void handleConfirmSold()}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={() => void handleConfirmDelete()}
      />
    </div>
  );
}
