"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { getMeta } from "@/lib/api/catalog";
import { createReport } from "@/lib/api/reports";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import type { ReportTargetType } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";

const reportSchema = z.object({
  reason: z.string().min(1, "Choose a reason for your report."),
  details: z
    .string()
    .max(1000, "Details can be up to 1,000 characters.")
    .optional(),
});

type ReportValues = z.infer<typeof reportSchema>;

const FALLBACK_REASONS = [
  { value: "counterfeit", label: "Counterfeit" },
  { value: "misleading", label: "Misleading" },
  { value: "prohibited_item", label: "Prohibited item" },
  { value: "offensive", label: "Offensive" },
  { value: "scam", label: "Scam" },
  { value: "other", label: "Other" },
];

export interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
  targetLabel?: string;
}

function ReportModalForm({
  onClose,
  targetType,
  targetId,
  onSubmittingChange,
}: {
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { toast } = useToast();
  const [submitError, setSubmitError] = useState<unknown>(null);

  const { data: meta, isLoading: metaLoading } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
    staleTime: 5 * 60_000,
  });

  const reasons = meta?.report_reasons ?? FALLBACK_REASONS;

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReportValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { reason: "", details: "" },
  });

  const onSubmit = async (values: ReportValues) => {
    if (!user) {
      onClose();
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    setSubmitError(null);
    onSubmittingChange(true);
    try {
      const res = await createReport({
        target_type: targetType,
        target_id: targetId,
        reason: values.reason,
        details: values.details?.trim() || null,
      });
      toast({
        title: res.duplicate ? "Already reported" : "Report submitted",
        description: res.duplicate
          ? "We already have an open report from you for this."
          : "Thank you. Our team will review it.",
        tone: "success",
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onClose();
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setSubmitError(err);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      id="report-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4"
    >
      <ApiErrorAlert error={submitError} />

      <div>
        <Label required>Reason</Label>
        {metaLoading ? (
          <div className="mt-2 space-y-2">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        ) : (
          <Controller
            control={control}
            name="reason"
            render={({ field }) => (
              <RadioGroup
                name="report-reason"
                options={reasons}
                value={field.value}
                onChange={field.onChange}
                ariaLabel="Report reason"
                className="mt-2"
              />
            )}
          />
        )}
        <FieldError message={errors.reason?.message} />
      </div>

      <div>
        <Label htmlFor="report-details">Details (optional)</Label>
        <Textarea
          id="report-details"
          rows={3}
          placeholder="Share anything that will help us review this..."
          hasError={Boolean(errors.details)}
          className="mt-1.5"
          {...register("details")}
        />
        <FieldError message={errors.details?.message} />
      </div>
    </form>
  );
}

export function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
  targetLabel,
}: ReportModalProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={targetType === "listing" ? "Report this listing" : "Report this member"}
      description={
        targetLabel
          ? `Tell us what looks wrong with ${targetLabel}.`
          : "Reports are private and reviewed by the LOOP team."
      }
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="report-form"
            variant="danger"
            loading={submitting}
          >
            Submit report
          </Button>
        </div>
      }
    >
      {open ? (
        <ReportModalForm
          onClose={onClose}
          targetType={targetType}
          targetId={targetId}
          onSubmittingChange={setSubmitting}
        />
      ) : null}
    </Modal>
  );
}
