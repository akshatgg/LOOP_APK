import type { Metadata } from "next";
import { AdminAuditLogsClient } from "@/components/admin/AdminAuditLogsClient";

export const metadata: Metadata = {
  title: "Audit log · Admin",
};

export default function AdminAuditLogsPage() {
  return <AdminAuditLogsClient />;
}
