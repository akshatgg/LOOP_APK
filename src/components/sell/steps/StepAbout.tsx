"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { patchListing } from "@/lib/api/listings";
import type { ProductDetailOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { WizardBottomBar } from "../WizardBottomBar";

const aboutSchema = z.object({
  title: z
    .string()
    .trim()
    .min(8, "Write a title of at least 8 characters.")
    .max(120, "Title can be up to 120 characters."),
  description: z
    .string()
    .trim()
    .min(20, "Write a description of at least 20 characters.")
    .max(3000, "Description can be up to 3,000 characters."),
});

type AboutValues = z.infer<typeof aboutSchema>;

export interface StepAboutProps {
  product: ProductDetailOut;
  isActiveListing: boolean;
  onProductUpdated: (next: ProductDetailOut) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepAbout({
  product,
  isActiveListing,
  onProductUpdated,
  onBack,
  onNext,
}: StepAboutProps) {
  const [submitError, setSubmitError] = useState<unknown>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AboutValues>({
    resolver: zodResolver(aboutSchema),
    defaultValues: {
      title: product.title ?? "",
      description: product.description ?? "",
    },
  });

  const titleValue = useWatch({ control, name: "title" }) ?? "";
  const descValue = useWatch({ control, name: "description" }) ?? "";

  const onSubmit = async (values: AboutValues) => {
    setSubmitError(null);
    try {
      const updated = await patchListing(product.id, {
        title: values.title.trim(),
        description: values.description.trim(),
      });
      onProductUpdated(updated);
      onNext();
    } catch (err) {
      setSubmitError(err);
    }
  };

  return (
    <form
      id="step-about-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6"
    >
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight text-ink">
          About the item
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Write clearly so buyers know exactly what they&apos;re looking at.
        </p>
      </div>

      <ApiErrorAlert error={submitError} />

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor="listing-title" required>
            Title
          </Label>
          <span className="text-xs tabular-nums text-ink-subtle">
            {titleValue.length}/120
          </span>
        </div>
        <Input
          id="listing-title"
          placeholder="e.g. Fabindia Indigo Handloom Cotton Kurta"
          hasError={Boolean(errors.title)}
          className="mt-1.5"
          {...register("title")}
        />
        <FieldError message={errors.title?.message} />
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor="listing-description" required>
            Description
          </Label>
          <span className="text-xs tabular-nums text-ink-subtle">
            {descValue.length}/3000
          </span>
        </div>
        <Textarea
          id="listing-description"
          rows={6}
          placeholder="Share the fabric, how it drapes or fits on you, how many times you wore it, and why you're letting it go..."
          hasError={Boolean(errors.description)}
          className="mt-1.5"
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />

        <div className="mt-3 rounded-[4px] border border-line bg-surface-muted/40 p-3 text-xs leading-relaxed text-ink-muted">
          <p className="font-medium text-ink">Helpful details to include:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>Fabric and weight (e.g. 100% linen, mid-weight denim)</li>
            <li>How it wears (relaxed, tailored, cropped, high-rise)</li>
            <li>Any tailoring or why you&apos;re selling it</li>
          </ul>
        </div>
      </div>

      <WizardBottomBar
        step={2}
        onBack={onBack}
        formId="step-about-form"
        loading={isSubmitting}
        nextLabel={isActiveListing ? "Save & continue" : "Next: Category"}
      />
    </form>
  );
}
