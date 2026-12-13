import type { Metadata } from "next";
import { DisputesListClient } from "@/components/disputes/DisputesListClient";

export const metadata: Metadata = {
  title: "Buyer-protection reports",
};

export default function AccountDisputesPage() {
  return <DisputesListClient />;
}
