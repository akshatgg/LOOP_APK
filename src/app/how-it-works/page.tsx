import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { serverFetch } from "@/lib/api/server";
import { formatINR } from "@/lib/format";
import type { Meta } from "@/lib/types";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "How LOOP works",
  description:
    "How buying and selling pre-loved fashion works on LOOP, including fees, Condition Cards, and Fit Confidence.",
};

const BUYER_STEPS = [
  {
    step: "01",
    title: "Browse with flat garment measurements",
    body: "Search by category, brand, size, colour, or city. Clothing listings include flat garment measurements in centimetres and a 9-point Condition Card.",
  },
  {
    step: "02",
    title: "Message or make an offer",
    body: "Ask the seller for extra photos or sizing context, or send an offer directly inside the listing conversation. Accepted offers hold your agreed price for 24 hours.",
  },
  {
    step: "03",
    title: "Reserve and pay through LOOP checkout",
    body: "Checking out reserves the one-off piece exclusively for 15 minutes while you complete payment in INR. Shipping is a flat platform price by parcel weight.",
  },
  {
    step: "04",
    title: "Inspect on arrival",
    body: "Follow your parcel from seller confirmation to delivery. You have 48 hours after delivery to confirm everything is fine or open a buyer-protection report.",
  },
] as const;

const SELLER_STEPS = [
  {
    step: "01",
    title: "Photograph & measure flat",
    body: "Upload clear front, back, and label photos (plus close-ups of any noticeable flaws) and enter flat measurements in centimetres.",
  },
  {
    step: "02",
    title: "Complete the Condition Card",
    body: "Answer all nine wear-and-flaw checks honestly and confirm the hygiene declaration for clothing.",
  },
  {
    step: "03",
    title: "Confirm & pack for pickup",
    body: "Confirm orders within 3 days, pack the clean garment, and mark it ready for pickup. There is no seller commission in this preview.",
  },
] as const;

const FALLBACK_FEES: Meta["fees"] = {
  protection_fixed_paise: 1500,
  protection_percent: 5,
  shipping_bands: [
    { max_grams: 500, fee_paise: 6900 },
    { max_grams: 1000, fee_paise: 8900 },
    { max_grams: 2000, fee_paise: 11900 },
    { max_grams: 999999, fee_paise: 14900 },
  ],
  dispute_window_hours: 48,
};

function formatBandLabel(
  band: { max_grams: number; fee_paise: number },
  prevMaxGrams: number,
): string {
  if (band.max_grams >= 100000) {
    const kg = prevMaxGrams / 1000;
    return `Above ${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
  }
  if (band.max_grams < 1000) {
    return `Up to ${band.max_grams} g`;
  }
  const kg = band.max_grams / 1000;
  return `Up to ${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
}

async function FeesSection() {
  const meta = await serverFetch<Meta>("/meta");
  const fees = meta?.fees ?? FALLBACK_FEES;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-[8px] border border-line bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
          Buyer protection fee
        </p>
        <p className="mt-2 font-serif text-2xl font-normal text-ink">
          {formatINR(fees.protection_fixed_paise)} + {fees.protection_percent}%
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Calculated on the item total and rounded to the nearest rupee. Covers
          dispute review and support across the{" "}
          {fees.dispute_window_hours ?? 48}-hour post-delivery protection window.
        </p>
        <p className="mt-3 text-xs font-medium text-ink">
          Seller commission: ₹0 (no seller commission in this preview).
        </p>
      </div>

      <div className="rounded-[8px] border border-line bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-subtle">
          Flat platform shipping
        </p>
        <p className="mt-2 font-serif text-2xl font-normal text-ink">
          Weight-based bands
        </p>
        <dl className="mt-3 divide-y divide-line border-t border-line text-sm">
          {fees.shipping_bands.map((band, index) => {
            const prevMax =
              index > 0 ? fees.shipping_bands[index - 1].max_grams : 0;
            return (
              <div
                key={band.max_grams}
                className="flex items-center justify-between py-2"
              >
                <dt className="text-ink-muted">
                  {formatBandLabel(band, prevMax)}
                </dt>
                <dd className="font-medium tabular-nums text-ink">
                  {formatINR(band.fee_paise)}
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-ink-subtle">
          Flat platform prices per parcel, not a live courier quote. Payments
          and shipping updates are simulated in this preview.
        </p>
      </div>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="py-10 sm:py-14">
      <Container className="max-w-4xl space-y-12">
        <header className="space-y-4 border-b border-line pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-subtle">
            Guide
          </p>
          <h1 className="font-serif text-4xl font-normal tracking-[-0.02em] text-ink sm:text-5xl">
            How LOOP works
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            A straightforward marketplace for pre-loved wardrobes across India —
            built around flat garment measurements, honest flaw disclosures, and
            clear fees.
          </p>
        </header>

        <section aria-label="Step by step" className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[8px] border border-line bg-surface p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-normal text-ink">
              For buyers
            </h2>
            <ol className="mt-5 space-y-5">
              {BUYER_STEPS.map((item) => (
                <li key={item.step} className="flex gap-4">
                  <span className="pt-0.5 font-serif text-sm tabular-nums text-sage">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[8px] border border-line bg-surface p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-normal text-ink">
              For sellers
            </h2>
            <ol className="mt-5 space-y-5">
              {SELLER_STEPS.map((item) => (
                <li key={item.step} className="flex gap-4">
                  <span className="pt-0.5 font-serif text-sm tabular-nums text-sage">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-label="Fees" className="space-y-4">
          <h2 className="font-serif text-2xl font-normal text-ink">
            Fees &amp; shipping explained
          </h2>
          <Suspense fallback={<Skeleton className="h-56 w-full rounded-[8px]" />}>
            <FeesSection />
          </Suspense>
        </section>

        <section
          aria-label="Condition Card and Fit Confidence"
          className="grid gap-6 md:grid-cols-2"
        >
          <div className="rounded-[8px] border border-line bg-surface p-6">
            <h2 className="font-serif text-xl font-normal text-ink">
              What the Condition Card is
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Every listing carries a Condition Card showing the seller&apos;s
              overall grade and nine specific checks (stains, holes, tears,
              pilling, fading, loose stitching, missing buttons, alterations,
              and other damage). It is declared by the seller and not inspected
              by LOOP before shipping.
            </p>
          </div>

          <div className="rounded-[8px] border border-line bg-surface p-6">
            <h2 className="font-serif text-xl font-normal text-ink">
              What Fit Confidence is
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Size tags vary wildly across brands. Save flat measurements of a
              top, bottom, dress, or jacket you already wear comfortably, and
              LOOP compares each centimetre against the listing&apos;s flat
              measurements. It is a practical guide, not a fit guarantee.
            </p>
          </div>
        </section>

        <div className="flex flex-wrap gap-3 border-t border-line pt-6">
          <Link
            href="/explore"
            className={buttonClasses({ variant: "primary" })}
          >
            Explore fashion
          </Link>
          <Link
            href="/buyer-protection"
            className={buttonClasses({ variant: "secondary" })}
          >
            Read Buyer protection
          </Link>
          <Link
            href="/selling"
            className={buttonClasses({ variant: "secondary" })}
          >
            Read Selling guide
          </Link>
        </div>
      </Container>
    </div>
  );
}
