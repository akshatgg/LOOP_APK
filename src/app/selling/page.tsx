import type { Metadata } from "next";
import Link from "next/link";
import { Camera, ClipboardCheck, PackageCheck, Ruler, Sparkles } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Selling on LOOP",
  description:
    "How to photograph, measure, grade condition, and ship pre-loved pieces on LOOP.",
};

const CONDITION_GRADES = [
  {
    grade: "New with tags",
    summary: "Never worn, original brand or store tags still attached.",
  },
  {
    grade: "Like new",
    summary: "Worn once or twice with no visible signs of wear.",
  },
  {
    grade: "Gently used",
    summary: "Worn a few times. Light signs of wear, all disclosed honestly.",
  },
  {
    grade: "Used",
    summary: "Worn regularly with visible wear, all disclosed in the checklist.",
  },
] as const;

export default function SellingGuidePage() {
  return (
    <div className="py-10 sm:py-14">
      <Container className="max-w-4xl space-y-10">
        <header className="space-y-4 border-b border-line pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-subtle">
            Seller guide
          </p>
          <h1 className="font-serif text-4xl font-normal tracking-[-0.02em] text-ink sm:text-5xl">
            Listing well on LOOP
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            Clear photos and accurate flat measurements reduce back-and-forth
            questions and prevent buyer disputes. There is no seller commission
            in this preview.
          </p>
          <div className="pt-1">
            <Link
              href="/sell"
              className={buttonClasses({ variant: "accent", size: "lg" })}
            >
              List an item
            </Link>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[8px] border border-line bg-surface p-6">
            <div className="flex items-center gap-2 text-ink">
              <Camera className="h-4 w-4 text-sage" aria-hidden="true" />
              <h2 className="font-serif text-xl font-normal">
                1. Photos that sell honestly
              </h2>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-ink-muted">
              <li>
                <strong className="font-medium text-ink">Front &amp; back:</strong>{" "}
                required on every listing. Shoot in natural daylight against a
                plain wall or floor.
              </li>
              <li>
                <strong className="font-medium text-ink">Label photo:</strong>{" "}
                photograph the brand and size/care tag (or mark if the tag was
                removed).
              </li>
              <li>
                <strong className="font-medium text-ink">Flaw close-ups:</strong>{" "}
                required whenever you declare noticeable or major wear so
                buyers know exactly what to expect.
              </li>
            </ul>
          </div>

          <div className="rounded-[8px] border border-line bg-surface p-6">
            <div className="flex items-center gap-2 text-ink">
              <Ruler className="h-4 w-4 text-sage" aria-hidden="true" />
              <h2 className="font-serif text-xl font-normal">
                2. Measuring guide (cm)
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Lay the garment flat on a bed or table, smooth out wrinkles without
              stretching, and measure in centimetres:
            </p>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-muted">
              <li>Tops &amp; jackets: chest (pit to pit × 2), shoulder, sleeve, length.</li>
              <li>Bottoms: waist (× 2), hip (× 2), inseam, rise, length.</li>
              <li>Dresses: bust (pit to pit × 2), waist (× 2), hip (× 2), length.</li>
            </ul>
          </div>
        </section>

        <section className="rounded-[8px] border border-line bg-surface p-6 space-y-4">
          <div className="flex items-center gap-2 text-ink">
            <ClipboardCheck className="h-4 w-4 text-sage" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-normal">
              3. Condition grades &amp; checklist
            </h2>
          </div>
          <p className="text-sm text-ink-muted">
            Choose the grade that matches overall wear, then answer all nine
            checklist items (stains, holes, tears, pilling, fading, loose
            stitching, missing buttons, alterations, other damage).
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {CONDITION_GRADES.map((item) => (
              <div
                key={item.grade}
                className="rounded-[4px] border border-line bg-background/50 p-4"
              >
                <p className="text-sm font-semibold text-ink">{item.grade}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[8px] border border-line bg-surface p-6">
            <div className="flex items-center gap-2 text-ink">
              <Sparkles className="h-4 w-4 text-sage" aria-hidden="true" />
              <h2 className="font-serif text-xl font-normal">
                4. Hygiene declaration
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Every clothing listing requires you to confirm the piece has been
              washed, dry-cleaned, or freshly steamed before listing. Never ship
              uncleaned garments.
            </p>
          </div>

          <div className="rounded-[8px] border border-line bg-surface p-6">
            <div className="flex items-center gap-2 text-ink">
              <PackageCheck className="h-4 w-4 text-sage" aria-hidden="true" />
              <h2 className="font-serif text-xl font-normal">
                5. Pickup &amp; dispatch
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Enter your 6-digit pickup pincode (kept private) and approximate
              parcel weight. When an item sells, confirm the order within 3
              days, pack it neatly, and mark it ready for pickup.
            </p>
          </div>
        </section>
      </Container>
    </div>
  );
}
