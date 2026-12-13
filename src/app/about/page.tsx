import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "About LOOP",
  description:
    "Why LOOP exists: helping good clothes in Indian wardrobes find a second life with clear measurements and honest condition notes.",
};

export default function AboutPage() {
  return (
    <div className="py-10 sm:py-16">
      <Container className="max-w-3xl space-y-8">
        <header className="space-y-3 border-b border-line pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-subtle">
            About
          </p>
          <h1 className="font-serif text-4xl font-normal tracking-[-0.02em] text-ink sm:text-5xl">
            Give good clothes another life.
          </h1>
        </header>

        <div className="space-y-6 text-base leading-relaxed text-ink-muted sm:text-lg">
          <p>
            Most wardrobes hold well-made clothes that rarely get worn — pieces
            bought for a season, a size change, or an occasion that passed.
            LOOP is a peer-to-peer resale marketplace built for India so those
            garments move directly from one wardrobe to the next instead of
            sitting idle.
          </p>
          <p>
            Buying second-hand online usually breaks down on two things:
            guessing whether a tag size will actually fit, and wondering what
            wear is hidden out of frame. Every clothing listing on LOOP pairs
            flat centimetre measurements with a structured Condition Card so
            sellers state flaws clearly up front and buyers know what they are
            getting.
          </p>
          <p>
            We prefer plain facts over inflated promises. Sellers declare
            condition honestly, buyers inspect parcels within a 48-hour
            protection window, and disputes are decided from submitted evidence.
            In this preview, payments, courier tracking, and SMS verification
            are simulated while the marketplace workflow runs end to end.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-line pt-6">
          <Link
            href="/explore"
            className={buttonClasses({ variant: "primary" })}
          >
            Explore fashion
          </Link>
          <Link
            href="/how-it-works"
            className={buttonClasses({ variant: "secondary" })}
          >
            How LOOP works
          </Link>
        </div>
      </Container>
    </div>
  );
}
