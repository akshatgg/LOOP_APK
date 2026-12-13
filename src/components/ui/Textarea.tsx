import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, hasError, rows = 4, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={hasError || undefined}
        className={cn(
          "block w-full rounded-[4px] border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sage disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
          hasError
            ? "border-danger focus-visible:outline-danger"
            : "border-line-strong hover:border-ink-subtle focus-visible:border-sage",
          className,
        )}
        {...props}
      />
    );
  },
);
