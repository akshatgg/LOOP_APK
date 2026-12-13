import type { Metadata } from "next";
import { InboxClient } from "@/components/inbox/InboxClient";

export const metadata: Metadata = {
  title: "Inbox",
};

export default function InboxPage() {
  return <InboxClient />;
}
