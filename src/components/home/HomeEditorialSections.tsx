import Link from "next/link";
import {
  ClipboardCheck,
  Ruler,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { SectionHeader } from "@/components/ui/SectionHeader";

const STYLE_TILES = [
  {
    slug: "streetwear",
    label: "Streetwear",
    src: "/media/editorial/style-streetwear.jpg",
  },
  { slug: "minimal", label: "Minimal", src: "/media/editorial/style-minimal.jpg" },
  { slug: "vintage", label: "Vintage", src: "/media/editorial/style-vintage.jpg" },
  { slug: "ethnic", label: "Ethnic", src: "/media/editorial/style-ethnic.jpg" },
  { slug: "workwear", label: "Workwear", src: "/media/editorial/style-workwear.jpg" },
  { slug: "party", label: "Party", src: "/media/editorial/style-party.jpg" },
] as const;

const BUYER_STEPS = [
  {
    step: "01",
    title: "Browse with real measurements",
    body: "Every clothing listing includes flat garment measurements in centimetres and a structured condition checklist.",
  },
  {
    step: "02",
    title: "Pay securely",
    body: "Checkout reserves the piece exclusively for you while you complete payment. Prices are in INR with flat shipping.",
  },
  {
    step: "03",
    title: "Report a problem within 48 hours of delivery",
    body: "Inspect your parcel on arrival. If something does not match the listing, open a dispute within 48 hours.",
  },
] as const;

const SELLER_STEPS = [
  {
    step: "01",
    title: "Photograph & measure",
    body: "Add clear front, back, and tag photos along with flat measurements so buyers know how it fits.",
  },
  {
    step: "02",
    title: "Declare condition honestly",
    body: "Answer the quick condition checklist and photograph any noticeable wear up front.",
  },
  {
    step: "03",
    title: "Ship from home",
    body: "Confirm the order, pack your item, and mark it ready for pickup.",
  },
] as const;

const WHY_LOOP_ITEMS = [
  {
    icon: ClipboardCheck,
    title: "Condition Card",
    body: "Every listing carries a structured, seller-declared condition checklist covering stains, pilling, alterations, and hardware.",
  },
  {
    icon: Ruler,
    title: "Fit Confidence",
    body: "Real garment measurements in cm, compared with yours, so you are not guessing from a size tag alone.",
  },
  {
    icon: UserCheck,
    title: "Seller credibility",
    body: "Ratings from completed orders and phone-verified badges help you see who you are buying from.",
  },
  {
    icon: ShieldCheck,
    title: "Buyer protection",
    body: "Report problems within 48 hours of delivery; we review evidence from both sides before resolving.",
  },
] as const;

export function HomeEditorialSections() {
  return (
    <>
      {/* Shop by style */}
      <section className="border-t border-line bg-surface py-12 sm:py-16">
        <Container className="space-y-6">
          <SectionHeader
            title="Shop by style"
            subtitle="Find pieces that match how you already dress"
            href="/explore"
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {STYLE_TILES.map((tile) => (
              <Link
                key={tile.slug}
                href={`/explore?style=${encodeURIComponent(tile.slug)}`}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <EditorialImage
                  src={tile.src}
                  alt={`${tile.label} pre-loved fashion`}
                  className="aspect-[3/4] transition-opacity duration-150 group-hover:opacity-95"
                  caption={tile.label}
                />
                <p className="mt-2.5 font-serif text-base text-ink transition-colors duration-150 group-hover:text-sage">
                  {tile.label}
                </p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* How LOOP works */}
      <section id="how-it-works" className="border-t border-line py-12 sm:py-16">
        <Container className="space-y-8">
          <SectionHeader
            title="How LOOP works"
            subtitle="Straightforward steps for both sides of the wardrobe"
          />

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="rounded-[8px] border border-line bg-surface p-6 sm:p-8">
              <h3 className="font-serif text-xl font-normal tracking-tight text-ink">
                For buyers
              </h3>
              <ol className="mt-5 space-y-5">
                {BUYER_STEPS.map((item) => (
                  <li key={item.step} className="flex gap-4">
                    <span className="pt-0.5 font-serif text-sm tabular-nums text-sage">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-[8px] border border-line bg-surface p-6 sm:p-8">
              <h3 className="font-serif text-xl font-normal tracking-tight text-ink">
                For sellers
              </h3>
              <ol className="mt-5 space-y-5">
                {SELLER_STEPS.map((item) => (
                  <li key={item.step} className="flex gap-4">
                    <span className="pt-0.5 font-serif text-sm tabular-nums text-sage">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      {/* Why shop with LOOP */}
      <section
        id="why-loop"
        className="border-t border-line bg-surface py-12 sm:py-16"
      >
        <Container className="space-y-8">
          <SectionHeader
            title="Why shop with LOOP"
            subtitle="Clarity before you buy, without inflated promises"
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_LOOP_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[8px] border border-line bg-background/60 p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-line bg-surface text-sage">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-normal text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Start selling band */}
      <section className="border-t border-line py-12 sm:py-16">
        <Container>
          <div className="grid items-center gap-8 overflow-hidden rounded-[8px] border border-line bg-surface p-6 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink sm:text-4xl">
                Clear space in your wardrobe
              </h2>
              <p className="max-w-lg text-base leading-relaxed text-ink-muted">
                Listing takes about five minutes. Add photos, share honest
                measurements, and pass along clothes that still have plenty of
                wear left.
              </p>
              <div className="pt-2">
                <Link
                  href="/sell"
                  className={buttonClasses({ variant: "accent", size: "lg" })}
                >
                  Start selling
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <EditorialImage
                src="/media/editorial/sell-wardrobe.jpg"
                alt="Organised wardrobe of pre-loved clothing ready to list"
                className="aspect-[4/3]"
                caption="Listing takes about five minutes."
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
