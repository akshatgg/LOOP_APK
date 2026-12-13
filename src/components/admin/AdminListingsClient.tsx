"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminListings,
  removeAdminListing,
  restoreAdminListing,
} from "@/lib/api/admin";
import { formatINR } from "@/lib/format";
import type { AdminListingOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { ProductImage } from "@/components/product/ProductImage";
import { ReasonModal } from "./ReasonModal";

function listingBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case "active":
      return "sage";
    case "reserved":
      return "warning";
    case "removed":
      return "danger";
    default:
      return "neutral";
  }
}

export function AdminListingsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const statusFilter = searchParams.get("status") ?? "";
  const [searchInput, setSearchInput] = useState(searchParams.get("q") ?? "");
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [removeTarget, setRemoveTarget] = useState<AdminListingOut | null>(
    null,
  );
  const [actionError, setActionError] = useState<unknown>(null);
  const [modalError, setModalError] = useState<unknown>(null);

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "listings", q, statusFilter],
    queryFn: ({ signal }) =>
      getAdminListings(
        { q: q || undefined, status: statusFilter || undefined },
        signal,
      ),
  });

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
  };

  const removeMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      removeAdminListing(id, reason),
    onMutate: () => setModalError(null),
    onSuccess: async () => {
      setRemoveTarget(null);
      await invalidate();
      toast({ title: "Listing removed", tone: "neutral" });
    },
    onError: (err) => setModalError(err),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => restoreAdminListing(id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await invalidate();
      toast({ title: "Listing restored", tone: "success" });
    },
    onError: (err) => setActionError(err),
  });

  const updateUrl = (nextQ: string, nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextQ) params.set("q", nextQ);
    if (nextStatus) params.set("status", nextStatus);
    const qs = params.toString();
    router.replace(qs ? `/admin/listings?${qs}` : "/admin/listings", {
      scroll: false,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-ink">Listings</h1>
          <p className="text-xs text-ink-muted">
            {listings.length} {listings.length === 1 ? "listing" : "listings"}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = searchInput.trim();
            setQ(trimmed);
            updateUrl(trimmed, statusFilter);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search title..."
            aria-label="Search listings"
            className="h-9 w-52 text-xs"
          />
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => updateUrl(q, e.target.value)}
            className="h-9 w-36 text-xs"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
            <option value="removed">Removed</option>
          </Select>
          <Button type="submit" variant="secondary" size="sm">
            Filter
          </Button>
        </form>
      </div>

      <ApiErrorAlert error={actionError} />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-[6px]" />
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load listings."
          />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : listings.length === 0 ? (
        <EmptyState
          title="No listings match"
          description="Try another search or status filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-[6px] border border-line bg-surface">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-background/60 text-ink-subtle">
                <th className="px-3 py-2.5 font-semibold">Item</th>
                <th className="px-3 py-2.5 font-semibold">Seller</th>
                <th className="px-3 py-2.5 font-semibold">Price</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Reports</th>
                <th className="px-3 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {listings.map((item) => (
                <tr key={item.id} className="hover:bg-background/40">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted">
                        <ProductImage
                          src={item.image_url}
                          alt={item.title}
                          aspectClassName="aspect-[4/5]"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={`/items/${item.id}`}
                            className="font-medium text-ink hover:text-sage hover:underline"
                          >
                            {item.title}
                          </Link>
                          {item.is_sample ? (
                            <Badge variant="outline">Sample</Badge>
                          ) : null}
                        </div>
                        {item.removed_reason ? (
                          <p className="mt-0.5 text-[11px] text-danger">
                            Removed: {item.removed_reason}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <Link
                      href={`/members/${item.seller_id}`}
                      className="text-ink-muted hover:text-ink hover:underline"
                    >
                      {item.seller_name}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-ink">
                    {item.price_paise !== null
                      ? formatINR(item.price_paise)
                      : "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={listingBadgeVariant(item.status)}
                      className="capitalize"
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-ink">
                    {item.reports}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/items/${item.id}`}
                        className="font-medium text-ink underline-offset-4 hover:text-sage hover:underline"
                      >
                        Open item
                      </Link>
                      {item.status === "removed" ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="min-h-8 px-2.5 text-xs"
                          loading={restoreMutation.isPending}
                          onClick={() => restoreMutation.mutate(item.id)}
                        >
                          Restore
                        </Button>
                      ) : item.status !== "sold" ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="min-h-8 px-2.5 text-xs text-danger hover:bg-danger/10"
                          onClick={() => {
                            setModalError(null);
                            setRemoveTarget(item);
                          }}
                        >
                          Remove
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ReasonModal
        open={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        title="Remove listing"
        description={removeTarget?.title}
        label="Removal reason"
        placeholder="State the reason for removing this listing..."
        confirmLabel="Remove listing"
        pending={removeMutation.isPending}
        error={modalError}
        onConfirm={(reason) =>
          removeTarget &&
          removeMutation.mutate({ id: removeTarget.id, reason })
        }
      />
    </div>
  );
}
