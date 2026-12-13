import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function NotFoundView() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-lg rounded-[8px] border border-line bg-surface p-8 text-center sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-subtle">
          404 · Not found
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-[-0.02em] text-ink sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          The page may have moved, or the link you followed isn&apos;t available.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className={buttonClasses({ variant: "primary" })}>
            Back to home
          </Link>
          <Link
            href="/explore"
            className={buttonClasses({ variant: "secondary" })}
          >
            Explore fashion
          </Link>
        </div>
      </div>
    </Container>
  );
}
