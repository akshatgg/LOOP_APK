"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const message =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected error occurred while loading this page.";

  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-lg rounded-[8px] border border-line bg-surface p-8 text-center sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-danger">
          Something went wrong
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
          We couldn&apos;t load this page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {message}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" onClick={() => retry()}>
            Try again
          </Button>
          <Link href="/" className={buttonClasses({ variant: "secondary" })}>
            Back to home
          </Link>
        </div>
      </div>
    </Container>
  );
}
