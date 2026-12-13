import type { Metadata } from "next";
import { ProfileClient } from "@/components/account/ProfileClient";

export const metadata: Metadata = {
  title: "Profile & addresses",
};

export default function AccountProfilePage() {
  return <ProfileClient />;
}
