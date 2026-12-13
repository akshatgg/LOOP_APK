import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { serverFetch } from "@/lib/api/server";
import { formatINR } from "@/lib/format";
import type { ProductDetailOut } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await serverFetch<ProductDetailOut>(`/products/${id}`);
  if (!product) {
    return {
      title: "Listing not found",
    };
  }

  const priceText =
    product.price_paise !== null ? ` · ${formatINR(product.price_paise)}` : "";
  const description =
    product.description.slice(0, 155) ||
    `${product.title}${priceText} on LOOP.`;
  const ogImage = product.images[0]?.url;

  return {
    title: `${product.title}${priceText}`,
    description,
    openGraph: {
      title: `${product.title}${priceText}`,
      description,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
  };
}

function ProductPageFallback() {
  return (
    <Container className="py-6 sm:py-10">
      <Skeleton className="mb-5 h-4 w-48" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 [&>*]:min-w-0">
        <div className="lg:col-span-7">
          <Skeleton className="aspect-[4/5] w-full rounded-[8px]" />
        </div>
        <div className="space-y-4 lg:col-span-5">
          <Skeleton className="h-72 w-full rounded-[8px]" />
          <Skeleton className="h-32 w-full rounded-[8px]" />
        </div>
      </div>
    </Container>
  );
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await serverFetch<ProductDetailOut>(`/products/${id}`);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient initialProduct={product} />;
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductPageFallback />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}
