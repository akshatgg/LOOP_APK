"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface WizardBottomBarProps {
  step: number;
  onBack: () => void;
  formId?: string;
  onNextClick?: () => void;
  nextLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  secondaryAction?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

export function WizardBottomBar({
  step,
  onBack,
  formId,
  onNextClick,
  nextLabel = "Save & continue",
  loading = false,
  disabled = false,
  secondaryAction,
}: WizardBottomBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={step <= 1 || loading}
          onClick={onBack}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Button>

        <div className="flex items-center gap-2">
          {secondaryAction ? (
            <Button
              type="button"
              variant="ghost"
              size="md"
              disabled={loading || secondaryAction.disabled}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          ) : null}

          <Button
            type={formId ? "submit" : "button"}
            form={formId}
            variant="primary"
            size="md"
            loading={loading}
            disabled={disabled}
            onClick={formId ? undefined : onNextClick}
          >
            <span>{nextLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
