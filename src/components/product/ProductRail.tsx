import type { ProductCard as ProductCardType } from "@/lib/types";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProductCard } from "./ProductCard";

export interface ProductRailProps {
  title: string;
  subtitle?: string;
  href: string;
  products: ProductCardType[];
}

export function ProductRail({
  title,
  subtitle,
  href,
  products,
}: ProductRailProps) {
  if (products.length === 0) return null;

  return (
    <section className="space-y-5">
      <SectionHeader title={title} subtitle={subtitle} href={href} />
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <div
            key={product.id}
            className="w-[64vw] max-w-[240px] shrink-0 snap-start md:w-auto md:max-w-none"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
