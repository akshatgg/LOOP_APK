import type { Metadata } from "next";
import { OffersListClient } from "@/components/offers/OffersListClient";

export const metadata: Metadata = {
  title: "Offers",
};

export default function SellerOffersPage() {
  return <OffersListClient mode="seller" />;
}
