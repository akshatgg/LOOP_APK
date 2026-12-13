import type { Metadata } from "next";
import { SellLandingClient } from "@/components/sell/SellLandingClient";

export const metadata: Metadata = {
  title: "Sell on LOOP",
  description:
    "List pre-loved clothes from your wardrobe with honest disclosures and measurements.",
};

export default function SellPage() {
  return <SellLandingClient />;
}
