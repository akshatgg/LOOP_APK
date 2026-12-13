import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function CheckoutQuoteErrorView({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const isConflict = error instanceof ApiError && error.status === 409;
  return (
    <Container className="max-w-2xl py-10">
      <Link
        href="/cart"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to bag
      </Link>
      <div className="rounded-[8px] border border-line bg-surface p-6">
        <h1 className="font-serif text-2xl font-normal text-ink">
          {isConflict
            ? "An item in this checkout is no longer available"
            : "Could not prepare checkout"}
        </h1>
        <ApiErrorAlert error={error} className="mt-4" />
        <div className="mt-5 flex flex-wrap gap-3">
          {!isConflict ? (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
          <Link href="/cart" className={buttonClasses({ variant: "primary" })}>
            Return to bag
          </Link>
          <Link
            href="/explore"
            className={buttonClasses({ variant: "secondary" })}
          >
            Explore similar pieces
          </Link>
        </div>
      </div>
    </Container>
  );
}
