"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { startConversation } from "@/lib/api/conversations";
import type { ConversationKind } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";

const QUICK_QUESTIONS: {
  label: string;
  kind: ConversationKind;
  body: string;
}[] = [
  {
    label: "Can you share more photos?",
    kind: "photo_request",
    body: "Hi, could you please share a few more photos of this item?",
  },
  {
    label: "What are the exact measurements?",
    kind: "size_question",
    body: "Hi, could you confirm the exact flat measurements for this piece?",
  },
];

const questionSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Write a message to send to the seller.")
    .max(2000, "Messages can be up to 2,000 characters."),
});

type QuestionValues = z.infer<typeof questionSchema>;

export interface QuestionModalProps {
  open: boolean;
  onClose: () => void;
  productId: string;
  productTitle: string;
}

function QuestionModalForm({
  onClose,
  productId,
  onSubmittingChange,
}: {
  onClose: () => void;
  productId: string;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const router = useRouter();
  const [kind, setKind] = useState<ConversationKind>("text");
  const [submitError, setSubmitError] = useState<unknown>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<QuestionValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: { body: "" },
  });

  const applyChip = (chip: (typeof QUICK_QUESTIONS)[number]) => {
    setKind(chip.kind);
    setValue("body", chip.body, { shouldValidate: true });
  };

  const onSubmit = async (values: QuestionValues) => {
    setSubmitError(null);
    onSubmittingChange(true);
    try {
      const conv = await startConversation({
        product_id: productId,
        body: values.body.trim(),
        kind,
      });
      onClose();
      router.push(`/inbox/${conv.id}`);
    } catch (err) {
      setSubmitError(err);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      id="question-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4"
    >
      <ApiErrorAlert error={submitError} />

      <div>
        <p className="text-xs font-medium text-ink-muted">Quick prompts</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((chip) => {
            const selected = kind === chip.kind;
            return (
              <button
                key={chip.kind}
                type="button"
                onClick={() => applyChip(chip)}
                className={
                  selected
                    ? "min-h-10 rounded-[4px] border border-sage bg-sage-soft/60 px-3 py-1.5 text-xs font-medium text-ink"
                    : "min-h-10 rounded-[4px] border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-ink hover:text-ink"
                }
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label htmlFor="question-body" required>
          Your message
        </Label>
        <Textarea
          id="question-body"
          rows={4}
          placeholder="Ask about fabric, care, measurements, or photos..."
          hasError={Boolean(errors.body)}
          className="mt-1.5"
          {...register("body", {
            onChange: () => {
              if (kind !== "text") setKind("text");
            },
          })}
        />
        <FieldError message={errors.body?.message} />
      </div>
    </form>
  );
}

export function QuestionModal({
  open,
  onClose,
  productId,
  productTitle,
}: QuestionModalProps) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ask a question"
      description={productTitle}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="question-form"
            variant="primary"
            loading={submitting}
          >
            Send message
          </Button>
        </div>
      }
    >
      {open ? (
        <QuestionModalForm
          onClose={onClose}
          productId={productId}
          onSubmittingChange={setSubmitting}
        />
      ) : null}
    </Modal>
  );
}
