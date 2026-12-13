import type { Metadata } from "next";
import { SellerOverviewClient } from "@/components/seller/SellerOverviewClient";

export const metadata: Metadata = {
  title: "Seller overview",
};

export default function SellerPage() {
  return <SellerOverviewClient />;
}
