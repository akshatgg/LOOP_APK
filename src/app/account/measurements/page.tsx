import type { Metadata } from "next";
import { MeasurementsClient } from "@/components/account/MeasurementsClient";

export const metadata: Metadata = {
  title: "Fit measurements",
};

export default function MeasurementsPage() {
  return <MeasurementsClient />;
}
