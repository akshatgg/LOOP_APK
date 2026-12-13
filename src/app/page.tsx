import { Suspense } from "react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EditorialImage } from "@/components/ui/EditorialImage";
import {
  HomeDynamicFallback,
  HomeDynamicSections,
} from "@/components/home/HomeDynamicSections";
import { HomeEditorialSections } from "@/components/home/HomeEditorialSections";

export default function HomePage() {
  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-line bg-surface">
        <Container className="py-10 sm:py-14 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-6">
              <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-5xl lg:text-[3.4rem]">
                Your next favourite outfit has already been made.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Discover pre-loved fashion from real wardrobes. Shop better
                brands, find unique pieces and give clothes another life.
              </p>
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Link
                  href="/explore"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
                >
                  Explore fashion
                </Link>
                <Link
                  href="/sell"
                  className={buttonClasses({ variant: "secondary", size: "lg" })}
                >
                  Sell your clothes
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:col-span-6 lg:grid-cols-12">
              <EditorialImage
                src="/media/editorial/hero-main.jpg"
                alt="Curated pre-loved garments hanging on a warm wooden rail"
                priority
                caption="Pre-loved pieces, honestly listed."
                className="aspect-[4/5] lg:col-span-8"
              />
              <EditorialImage
                src="/media/editorial/hero-rack.jpg"
                alt="Folded textiles and wardrobe staples ready for a second life"
                priority
                caption="From real Indian wardrobes."
                className="hidden aspect-[3/4] self-end lg:col-span-4 lg:block"
              />
            </div>
          </div>
        </Container>
      </section>

      <Suspense fallback={<HomeDynamicFallback />}>
        <HomeDynamicSections />
      </Suspense>

      <HomeEditorialSections />
    </div>
  );
}
