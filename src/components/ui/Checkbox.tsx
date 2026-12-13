import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox({ className, label, description, id, ...props }, ref) {
    return (
      <label
        htmlFor={id}
        className={cn(
          "group flex min-h-11 cursor-pointer items-center gap-3 py-1 select-none",
          props.disabled && "cursor-not-allowed opacity-60",
          className,
        )}
      >
        <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden="true"
            className="flex h-5 w-5 items-center justify-center rounded-[4px] border border-line-strong bg-surface transition-colors duration-150 group-hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sage"
          >
            <Check className="h-3.5 w-3.5 text-surface opacity-0 transition-opacity duration-150 peer-checked:opacity-100" />
          </span>
          <Check
            aria-hidden="true"
            className="pointer-events-none absolute h-3.5 w-3.5 text-surface opacity-0 transition-opacity duration-150 peer-checked:opacity-100"
          />
        </span>
        {label || description ? (
          <span className="flex flex-col">
            {label ? (
              <span className="text-sm text-ink leading-snug">{label}</span>
            ) : null}
            {description ? (
              <span className="text-xs text-ink-muted">{description}</span>
            ) : null}
          </span>
        ) : null}
      </label>
    );
  },
);
