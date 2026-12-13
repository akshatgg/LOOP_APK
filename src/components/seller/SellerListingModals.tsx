"use client";

import type { SellerListingOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export interface SellerListingModalsProps {
  soldTarget: SellerListingOut | null;
  deleteTarget: SellerListingOut | null;
  modalError: unknown;
  modalPending: boolean;
  onCloseSold: () => void;
  onConfirmSold: () => void;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
}

export function SellerListingModals({
  soldTarget,
  deleteTarget,
  modalError,
  modalPending,
  onCloseSold,
  onConfirmSold,
  onCloseDelete,
  onConfirmDelete,
}: SellerListingModalsProps) {
  return (
    <>
      <Modal
        open={Boolean(soldTarget)}
        onClose={onCloseSold}
        title="Mark as sold elsewhere?"
        description="This takes the item off LOOP immediately and marks it as sold."
        footer={
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={onCloseSold}
              disabled={modalPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={modalPending}
              onClick={onConfirmSold}
            >
              Mark as sold
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <ApiErrorAlert error={modalError} />
          <p className="text-sm text-ink-muted">
            Confirm that{" "}
            <span className="font-medium text-ink">{soldTarget?.title}</span>{" "}
            is no longer available for buyers on LOOP.
          </p>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={onCloseDelete}
        title={
          deleteTarget?.status === "draft" ? "Delete draft?" : "Remove listing?"
        }
        description={
          deleteTarget?.status === "draft"
            ? "Drafts and their photos are permanently deleted."
            : "Live listings are removed from search and buyer views."
        }
        footer={
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={onCloseDelete}
              disabled={modalPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={modalPending}
              onClick={onConfirmDelete}
            >
              {deleteTarget?.status === "draft"
                ? "Delete draft"
                : "Remove listing"}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <ApiErrorAlert error={modalError} />
          <p className="text-sm text-ink-muted">
            Are you sure you want to{" "}
            {deleteTarget?.status === "draft" ? "delete" : "remove"}{" "}
            <span className="font-medium text-ink">
              {deleteTarget?.title}
            </span>
            ?
          </p>
        </div>
      </Modal>
    </>
  );
}
