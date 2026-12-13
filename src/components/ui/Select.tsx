import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, hasError, children, ...props }, ref) {
    return (
      <div className="relative">
        <select
          ref={ref}
          aria-invalid={hasError || undefined}
          className={cn(
            "block w-full min-h-11 appearance-none rounded-[4px] border bg-surface py-2 pl-3.5 pr-9 text-sm text-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sage disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
            hasError
              ? "border-danger focus-visible:outline-danger"
              : "border-line-strong hover:border-ink-subtle focus-visible:border-sage",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
        />
      </div>
    );
  },
);
