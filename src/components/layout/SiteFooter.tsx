import Link from "next/link";
import { Container } from "@/components/ui/Container";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface pb-20 md:pb-0">
      <Container className="py-10 sm:py-12">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Link
              href="/"
              className="font-serif text-xl font-normal tracking-[0.08em] text-ink"
            >
              LOOP
            </Link>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Give good clothes another life. Buy pre-loved and know what
              you&apos;re getting.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-8 gap-y-3 text-sm"
          >
            <Link
              href="/how-it-works"
              className="text-ink-muted transition-colors duration-150 hover:text-ink"
            >
              How LOOP works
            </Link>
            <Link
              href="/buyer-protection"
              className="text-ink-muted transition-colors duration-150 hover:text-ink"
            >
              Buyer protection
            </Link>
            <Link
              href="/selling"
              className="text-ink-muted transition-colors duration-150 hover:text-ink"
            >
              Selling on LOOP
            </Link>
            <Link
              href="/about"
              className="text-ink-muted transition-colors duration-150 hover:text-ink"
            >
              About LOOP
            </Link>
            <Link
              href="/explore"
              className="text-ink-muted transition-colors duration-150 hover:text-ink"
            >
              Explore fashion
            </Link>
          </nav>
        </div>

        <div className="mt-8 border-t border-line pt-6 text-xs text-ink-subtle">
          <p>
            Prices in INR. Payments and shipping are simulated in this preview.
          </p>
        </div>
      </Container>
    </footer>
  );
}
