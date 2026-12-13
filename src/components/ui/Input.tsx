import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, hasError, type = "text", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      aria-invalid={hasError || undefined}
      className={cn(
        "block w-full min-h-11 rounded-[4px] border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sage disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
        hasError
          ? "border-danger focus-visible:outline-danger"
          : "border-line-strong hover:border-ink-subtle focus-visible:border-sage",
        className,
      )}
      {...props}
    />
  );
});
