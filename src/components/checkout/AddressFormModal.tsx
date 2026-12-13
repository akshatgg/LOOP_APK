"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createAddress, updateAddress } from "@/lib/api/addresses";
import type { AddressOut, Meta } from "@/lib/types";
import {
  addressSchema,
  stripIndianPhone,
  type AddressValues,
} from "@/lib/validation/address";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";

export interface AddressFormModalProps {
  open: boolean;
  onClose: () => void;
  meta: Meta | undefined;
  address?: AddressOut | null;
  defaultIsDefault?: boolean;
  onCreated?: (address: AddressOut) => void;
  onSaved?: (address: AddressOut) => void;
}

function AddressFormBody({
  meta,
  address,
  defaultIsDefault,
  onDone,
  onSubmittingChange,
}: {
  meta: Meta | undefined;
  address?: AddressOut | null;
  defaultIsDefault: boolean;
  onDone: (address: AddressOut) => void;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const [submitError, setSubmitError] = useState<unknown>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      full_name: address?.full_name ?? "",
      phone: address ? stripIndianPhone(address.phone) : "",
      line1: address?.line1 ?? "",
      line2: address?.line2 ?? "",
      landmark: address?.landmark ?? "",
      state: address?.state ?? "",
      city: address?.city ?? "",
      pincode: address?.pincode ?? "",
      is_default: address ? address.is_default : defaultIsDefault,
    },
  });

  const selectedState = useWatch({ control, name: "state" });
  const citySuggestions = selectedState
    ? (meta?.cities_by_state[selectedState] ?? [])
    : [];

  const onSubmit = async (values: AddressValues) => {
    setSubmitError(null);
    onSubmittingChange(true);
    const payload = {
      full_name: values.full_name.trim(),
      phone: `+91${stripIndianPhone(values.phone)}`,
      line1: values.line1.trim(),
      line2: values.line2?.trim() || null,
      landmark: values.landmark?.trim() || null,
      city: values.city.trim(),
      state: values.state,
      pincode: values.pincode.trim(),
      is_default: Boolean(values.is_default),
    };
    try {
      const saved = address
        ? await updateAddress(address.id, payload)
        : await createAddress(payload);
      onDone(saved);
    } catch (err) {
      setSubmitError(err);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      id="new-address-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4"
    >
      <ApiErrorAlert error={submitError} />

      <div>
        <Label htmlFor="addr-name" required>
          Full name
        </Label>
        <Input
          id="addr-name"
          autoComplete="name"
          placeholder="Aditya Rao"
          hasError={Boolean(errors.full_name)}
          className="mt-1.5"
          {...register("full_name")}
        />
        <FieldError message={errors.full_name?.message} />
      </div>

      <div>
        <Label htmlFor="addr-phone" required>
          Mobile number
        </Label>
        <Input
          id="addr-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          hasError={Boolean(errors.phone)}
          className="mt-1.5"
          {...register("phone")}
        />
        <FieldError message={errors.phone?.message} />
      </div>

      <div>
        <Label htmlFor="addr-line1" required>
          Address line 1
        </Label>
        <Input
          id="addr-line1"
          autoComplete="address-line1"
          placeholder="Flat / House no., building, street"
          hasError={Boolean(errors.line1)}
          className="mt-1.5"
          {...register("line1")}
        />
        <FieldError message={errors.line1?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="addr-line2">Address line 2</Label>
          <Input
            id="addr-line2"
            autoComplete="address-line2"
            placeholder="Area, locality (optional)"
            hasError={Boolean(errors.line2)}
            className="mt-1.5"
            {...register("line2")}
          />
          <FieldError message={errors.line2?.message} />
        </div>

        <div>
          <Label htmlFor="addr-landmark">Landmark</Label>
          <Input
            id="addr-landmark"
            placeholder="Near park, metro (optional)"
            hasError={Boolean(errors.landmark)}
            className="mt-1.5"
            {...register("landmark")}
          />
          <FieldError message={errors.landmark?.message} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="addr-state" required>
            State
          </Label>
          <Select
            id="addr-state"
            hasError={Boolean(errors.state)}
            className="mt-1.5"
            {...register("state")}
          >
            <option value="">Select state</option>
            {(meta?.states ?? []).map((stateName) => (
              <option key={stateName} value={stateName}>
                {stateName}
              </option>
            ))}
          </Select>
          <FieldError message={errors.state?.message} />
        </div>

        <div>
          <Label htmlFor="addr-city" required>
            City
          </Label>
          <Input
            id="addr-city"
            list="checkout-city-options"
            autoComplete="address-level2"
            placeholder="Bengaluru"
            hasError={Boolean(errors.city)}
            className="mt-1.5"
            {...register("city")}
          />
          <datalist id="checkout-city-options">
            {citySuggestions.map((cityName) => (
              <option key={cityName} value={cityName} />
            ))}
          </datalist>
          <FieldError message={errors.city?.message} />
        </div>
      </div>

      <div>
        <Label htmlFor="addr-pincode" required>
          Pincode
        </Label>
        <Input
          id="addr-pincode"
          inputMode="numeric"
          maxLength={6}
          autoComplete="postal-code"
          placeholder="560038"
          hasError={Boolean(errors.pincode)}
          className="mt-1.5 max-w-44 tabular-nums"
          {...register("pincode")}
        />
        <FieldError message={errors.pincode?.message} />
      </div>

      <Checkbox
        id="addr-default"
        label="Set as default delivery address"
        {...register("is_default")}
      />
    </form>
  );
}

export function AddressFormModal({
  open,
  onClose,
  meta,
  address = null,
  defaultIsDefault = false,
  onCreated,
  onSaved,
}: AddressFormModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const handleDone = (saved: AddressOut) => {
    onSaved?.(saved);
    onCreated?.(saved);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={address ? "Edit delivery address" : "Add delivery address"}
      description="Only the courier sees your full address. The seller sees your city and pincode."
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="new-address-form"
            variant="primary"
            loading={submitting}
          >
            {address ? "Update address" : "Save address"}
          </Button>
        </div>
      }
    >
      {open ? (
        <AddressFormBody
          key={address?.id ?? "new"}
          meta={meta}
          address={address}
          defaultIsDefault={defaultIsDefault}
          onDone={handleDone}
          onSubmittingChange={setSubmitting}
        />
      ) : null}
    </Modal>
  );
}
