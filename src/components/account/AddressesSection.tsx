"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import {
  deleteAddress,
  getAddresses,
  updateAddress,
} from "@/lib/api/addresses";
import { useAuth } from "@/lib/auth";
import type { AddressOut, Meta } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { AddressFormModal } from "@/components/checkout/AddressFormModal";

export function AddressesSection({ meta }: { meta: Meta | undefined }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AddressOut | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const {
    data: addresses = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: ({ signal }) => getAddresses(signal),
    enabled: Boolean(user),
  });

  const defaultMutation = useMutation({
    mutationFn: (addr: AddressOut) =>
      updateAddress(addr.id, {
        full_name: addr.full_name,
        phone: addr.phone,
        line1: addr.line1,
        line2: addr.line2,
        landmark: addr.landmark,
        city: addr.city,
        state: addr.state,
        pincode: addr.pincode,
        is_default: true,
      }),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast({ title: "Default address updated", tone: "success" });
    },
    onError: (err) => setActionError(err),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAddress(id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast({ title: "Address removed", tone: "neutral" });
    },
    onError: (err) => setActionError(err),
  });

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (addr: AddressOut) => {
    setEditing(addr);
    setModalOpen(true);
  };

  return (
    <section
      aria-label="Saved addresses"
      className="space-y-4 rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h2 className="font-serif text-xl font-normal text-ink">
            Delivery addresses
          </h2>
        </div>
        <Button variant="secondary" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add address
        </Button>
      </div>

      <p className="text-xs text-ink-muted">
        Only the courier sees your full address. Sellers only see your city and
        pincode.
      </p>

      <ApiErrorAlert error={actionError} />

      {isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-24 w-full rounded-[4px]" />
          <Skeleton className="h-24 w-full rounded-[4px]" />
        </div>
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert
            error={error}
            fallbackMessage="Could not load saved addresses."
          />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-line-strong bg-background/60 p-6 text-center">
          <p className="text-sm font-medium text-ink">No saved addresses yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Add an address for faster checkout.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={openAdd}
            className="mt-3"
          >
            Add address
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {addresses.map((addr) => (
            <li
              key={addr.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-[4px] border border-line bg-background/40 p-4"
            >
              <div className="min-w-0 flex-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{addr.full_name}</span>
                  {addr.is_default ? (
                    <Badge variant="sage">Default</Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {[
                    addr.line1,
                    addr.line2,
                    addr.landmark ? `Landmark: ${addr.landmark}` : null,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="text-xs text-ink-muted">
                  {addr.city}, {addr.state} — {addr.pincode}
                </p>
                <p className="mt-1 text-xs text-ink-subtle">{addr.phone}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!addr.is_default ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={defaultMutation.isPending}
                    onClick={() => defaultMutation.mutate(addr)}
                  >
                    Set default
                  </Button>
                ) : null}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEdit(addr)}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(addr.id)}
                  className="text-danger hover:bg-danger/10"
                  aria-label={`Delete address for ${addr.full_name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AddressFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        meta={meta}
        address={editing}
        defaultIsDefault={addresses.length === 0}
        onSaved={() => {
          setModalOpen(false);
          void queryClient.invalidateQueries({ queryKey: ["addresses"] });
          toast({
            title: editing ? "Address updated" : "Address added",
            tone: "success",
          });
        }}
      />
    </section>
  );
}
