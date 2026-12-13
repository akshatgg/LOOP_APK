import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Clock, FileCheck, ShieldCheck } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Buyer protection",
  description:
    "What LOOP Buyer Protection covers, reporting windows, evidence guidelines, and what is not covered.",
};

const COVERED_REASONS = [
  {
    title: "Item is materially different from the listing",
    detail:
      "Key attributes such as colour, fabric, size label, or garment measurements differ significantly from what was listed.",
  },
  {
    title: "Major damage that wasn't disclosed",
    detail:
      "Noticeable stains, holes, tears, or broken hardware that were not reported on the seller's Condition Card.",
  },
  {
    title: "Wrong item received",
    detail: "You received a completely different garment or parcel.",
  },
  {
    title: "Order never arrived",
    detail:
      "The order was confirmed by the seller but never delivered to you.",
  },
  {
    title: "Problem with delivery",
    detail:
      "Parcel lost in transit, damaged in transit, or stuck without courier progress.",
  },
] as const;

export default function BuyerProtectionPage() {
  return (
    <div className="py-10 sm:py-14">
      <Container className="max-w-4xl space-y-10">
        <header className="space-y-4 border-b border-line pb-8">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-sage-hover">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Buyer protection</span>
          </div>
          <h1 className="font-serif text-4xl font-normal tracking-[-0.02em] text-ink sm:text-5xl">
            Protected when you pay through LOOP
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            If an order does not arrive or differs materially from its listing,
            you can open a report and have both sides reviewed with evidence.
          </p>
        </header>

        <div
          role="note"
          className="rounded-[8px] border border-sage/40 bg-sage-soft/35 p-5 text-sm text-ink"
        >
          <p className="font-semibold">Always pay through LOOP checkout</p>
          <p className="mt-1 leading-relaxed text-ink-muted">
            Orders paid outside LOOP checkout (such as direct UPI transfers or
            cash) are not tracked or covered by Buyer Protection. Refunds in
            this preview are simulated — no real money is moved.
          </p>
        </div>

        <section aria-label="What is covered" className="space-y-4">
          <h2 className="font-serif text-2xl font-normal text-ink">
            What&apos;s covered
          </h2>
          <p className="text-sm text-ink-muted">
            Buyer Protection covers five specific problem categories:
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {COVERED_REASONS.map((reason) => (
              <li
                key={reason.title}
                className="rounded-[8px] border border-line bg-surface p-5"
              >
                <h3 className="text-sm font-semibold text-ink">
                  {reason.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {reason.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Reporting windows"
          className="grid gap-5 md:grid-cols-2"
        >
          <div className="rounded-[8px] border border-line bg-surface p-6">
            <div className="flex items-center gap-2 text-ink">
              <Clock className="h-4 w-4 text-sage" aria-hidden="true" />
              <h2 className="font-serif text-xl font-normal">
                When you can report
              </h2>
            </div>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-muted">
              <li>
                <strong className="font-medium text-ink">
                  Item problems (different, undisclosed damage, wrong item):
                </strong>{" "}
                within 48 hours after delivery.
              </li>
              <li>
                <strong className="font-medium text-ink">
                  Missing order or delivery problems:
                </strong>{" "}
                from the moment the seller confirms the order onward.
              </li>
            </ul>
          </div>

          <div className="rounded-[8px] border border-line bg-surface p-6">
            <div className="flex items-center gap-2 text-ink">
              <FileCheck className="h-4 w-4 text-sage" aria-hidden="true" />
              <h2 className="font-serif text-xl font-normal">
                What evidence helps
              </h2>
            </div>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-ink-muted">
              <li>Clear daylight photos of the full garment and the issue.</li>
              <li>
                A photo showing a measuring tape laid flat across the disputed
                dimension, if measurements differ.
              </li>
              <li>Photos of the shipping label and outer parcel packaging.</li>
              <li>A calm, factual description comparing against the listing.</li>
            </ul>
          </div>
        </section>

        <section
          aria-label="How decisions are made"
          className="rounded-[8px] border border-line bg-surface p-6 space-y-4"
        >
          <h2 className="font-serif text-2xl font-normal text-ink">
            How decisions are made &amp; possible outcomes
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            When you open a report, auto-completion pauses while a LOOP admin
            reviews the original listing snapshot, Condition Card disclosures,
            messages, and evidence uploaded by both buyer and seller. We may ask
            either side for extra photos before deciding.
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">
            Possible outcomes are:{" "}
            <strong className="font-medium text-ink">Full refund</strong>,{" "}
            <strong className="font-medium text-ink">Partial refund</strong>,{" "}
            <strong className="font-medium text-ink">Return and refund</strong>,
            or <strong className="font-medium text-ink">No refund</strong>.
            LOOP never promises an unconditional refund — every case is judged
            on the evidence. Refunds are simulated in this preview.
          </p>
        </section>

        <section
          aria-label="What is not covered"
          className="rounded-[8px] border border-line bg-surface p-6"
        >
          <div className="flex items-center gap-2 text-ink">
            <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
            <h2 className="font-serif text-xl font-normal">
              What&apos;s not covered
            </h2>
          </div>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-ink-muted">
            <li>Change of mind or ordering the wrong size by mistake.</li>
            <li>
              Fit differences when the seller&apos;s flat measurements were
              accurate.
            </li>
            <li>
              Wear, flaws, or alterations already disclosed on the Condition Card
              or shown in defect photos.
            </li>
            <li>Transactions completed outside LOOP checkout.</li>
          </ul>
        </section>

        <div className="flex flex-wrap gap-3 border-t border-line pt-6">
          <Link
            href="/account/orders"
            className={buttonClasses({ variant: "primary" })}
          >
            View your orders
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
