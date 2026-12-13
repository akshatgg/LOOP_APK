"use client";

import { useState, type FormEvent } from "react";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";

export interface ReasonModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  confirmLabel: string;
  confirmVariant?: "primary" | "danger";
  pending: boolean;
  error: unknown;
  onConfirm: (reason: string) => void;
}

function ReasonModalForm({
  formId,
  label,
  placeholder,
  required,
  minLength,
  maxLength,
  error,
  onConfirm,
}: {
  formId: string;
  label: string;
  placeholder?: string;
  required: boolean;
  minLength: number;
  maxLength: number;
  error: unknown;
  onConfirm: (reason: string) => void;
}) {
  const [text, setText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (required && trimmed.length < minLength) {
      setValidationError(
        `Enter at least ${minLength} characters.`,
      );
      return;
    }
    setValidationError(null);
    onConfirm(trimmed);
  };

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-3">
      <ApiErrorAlert error={error} />
      {validationError ? <FieldError message={validationError} /> : null}
      <div>
        <Label htmlFor={`${formId}-input`} required={required}>
          {label}
        </Label>
        <Textarea
          id={`${formId}-input`}
          rows={3}
          maxLength={maxLength}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className="mt-1.5"
        />
      </div>
    </form>
  );
}

export function ReasonModal({
  open,
  onClose,
  title,
  description,
  label,
  placeholder,
  required = true,
  minLength = 3,
  maxLength = 300,
  confirmLabel,
  confirmVariant = "danger",
  pending,
  error,
  onConfirm,
}: ReasonModalProps) {
  const formId = "admin-reason-form";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            variant={confirmVariant}
            loading={pending}
            disabled={pending}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      {open ? (
        <ReasonModalForm
          formId={formId}
          label={label}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          error={error}
          onConfirm={onConfirm}
        />
      ) : null}
    </Modal>
  );
}
