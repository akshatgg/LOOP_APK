import { AlertCircle } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/cn";

export interface ApiErrorAlertProps {
  error: unknown;
  fallbackMessage?: string;
  className?: string;
}

export function extractErrorInfo(
  error: unknown,
  fallbackMessage = "Something went wrong. Please try again.",
): { message: string; problems: string[] } {
  if (error instanceof ApiError) {
    return {
      message: error.detail || fallbackMessage,
      problems: error.problems ?? [],
    };
  }
  if (error instanceof Error && error.message) {
    return { message: error.message, problems: [] };
  }
  if (typeof error === "string" && error.trim()) {
    return { message: error, problems: [] };
  }
  return { message: fallbackMessage, problems: [] };
}

export function ApiErrorAlert({
  error,
  fallbackMessage,
  className,
}: ApiErrorAlertProps) {
  if (!error) return null;
  const { message, problems } = extractErrorInfo(error, fallbackMessage);

  return (
    <div
      role="alert"
      className={cn(
        "rounded-[4px] border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-medium leading-snug">{message}</p>
          {problems.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed">
              {problems.map((problem, idx) => (
                <li key={`${idx}-${problem}`}>{problem}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
