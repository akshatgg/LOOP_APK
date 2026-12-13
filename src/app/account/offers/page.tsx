import type { Metadata } from "next";
import { OffersListClient } from "@/components/offers/OffersListClient";

export const metadata: Metadata = {
  title: "Your offers",
};

export default function AccountOffersPage() {
  return <OffersListClient mode="buyer" />;
}
