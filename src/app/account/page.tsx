import type { Metadata } from "next";
import { AccountHubClient } from "@/components/account/AccountHubClient";

export const metadata: Metadata = {
  title: "Account",
};

export default function AccountPage() {
  return <AccountHubClient />;
}
