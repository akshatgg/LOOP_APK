"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Plus, Shirt, Trash2 } from "lucide-react";
import {
  createDraft,
  deleteListing,
  getSellerListings,
} from "@/lib/api/listings";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import type { SellerListingOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

export function SellLandingClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<unknown>(null);
  const [deleteTarget, setDeleteTarget] = useState<SellerListingOut | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/sell");
    }
  }, [authLoading, user, router]);

  const {
    data: drafts = [],
    isLoading: draftsLoading,
    isError: draftsError,
    error: draftsErrObj,
    refetch,
  } = useQuery({
    queryKey: ["seller-listings", "draft", user?.id],
    queryFn: ({ signal }) => getSellerListings("draft", signal),
    enabled: Boolean(user),
  });

  const handleStartNew = async () => {
    setCreateError(null);
    setCreating(true);
    try {
      const draft = await createDraft();
      await queryClient.invalidateQueries({ queryKey: ["seller-listings"] });
      router.replace(`/sell/${draft.id}`);
    } catch (err) {
      setCreateError(err);
      setCreating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteListing(deleteTarget.id);
      await queryClient.invalidateQueries({ queryKey: ["seller-listings"] });
      toast({ title: "Draft deleted", tone: "neutral" });
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err);
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <Container className="max-w-3xl py-10">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-3 h-5 w-96" />
        <Skeleton className="mt-8 h-36 w-full rounded-[8px]" />
      </Container>
    );
  }

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink sm:text-4xl">
            Sell an item
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Zero seller commission in this preview. Your draft saves at every
            step.
          </p>
        </div>
        <Link
          href="/seller/listings"
          className={buttonClasses({ variant: "secondary", size: "sm" })}
        >
          Manage listings
        </Link>
      </div>

      <div className="mt-6">
        <ApiErrorAlert error={createError} />
      </div>

      {/* Start new CTA */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-[8px] border border-line bg-surface p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-xl font-normal text-ink">
            Start a new listing
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Add photos, condition disclosures, and flat measurements in about
            five minutes.
          </p>
        </div>
        <Button
          variant="primary"
          size="lg"
          loading={creating}
          onClick={() => void handleStartNew()}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Start a new listing
        </Button>
      </div>

      {/* Continue a draft */}
      <section aria-label="Draft listings" className="mt-10 space-y-4">
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          Continue a draft
        </h2>

        {draftsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-[8px]" />
            ))}
          </div>
        ) : draftsError ? (
          <div className="space-y-3">
            <ApiErrorAlert
              error={draftsErrObj}
              fallbackMessage="Could not load your drafts."
            />
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : drafts.length === 0 ? (
          <EmptyState
            title="No drafts saved yet"
            description="Start a new listing above whenever you're ready to clear space in your wardrobe."
            icon={<Shirt className="h-5 w-5" />}
          />
        ) : (
          <ul className="space-y-3">
            {drafts.map((draft) => (
              <li
                key={draft.id}
                className="flex flex-col justify-between gap-4 rounded-[8px] border border-line bg-surface p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-[4px] border border-line bg-surface-muted">
                    {draft.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.image_url}
                        alt={draft.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-ink-subtle">
                        <Shirt className="h-5 w-5" strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">
                      {draft.title}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {[
                        draft.price_paise !== null
                          ? formatINR(draft.price_paise)
                          : "Price not set",
                        draft.size_label ? `Size ${draft.size_label}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-1 text-xs text-ink-subtle">
                      {draft.publish_problems.length === 0
                        ? "Ready to publish"
                        : `${draft.publish_problems.length} ${
                            draft.publish_problems.length === 1
                              ? "detail"
                              : "details"
                          } left`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Delete ${draft.title}`}
                    onClick={() => {
                      setDeleteError(null);
                      setDeleteTarget(draft);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-ink-muted" />
                  </Button>
                  <Link
                    href={`/sell/${draft.id}`}
                    className={buttonClasses({ variant: "secondary", size: "sm" })}
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete draft?"
        description="This permanently removes the draft and its uploaded photos."
        footer={
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={() => void handleConfirmDelete()}
            >
              Delete draft
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <ApiErrorAlert error={deleteError} />
          <p className="text-sm text-ink-muted">
            Are you sure you want to delete{" "}
            <span className="font-medium text-ink">
              {deleteTarget?.title ?? "this draft"}
            </span>
            ?
          </p>
        </div>
      </Modal>
    </Container>
  );
}
