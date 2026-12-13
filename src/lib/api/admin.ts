import { apiFetch } from "./client";
import type {
  AdminAuditLogOut,
  AdminDisputeOut,
  AdminDisputeTransitionIn,
  AdminListingOut,
  AdminOrderOut,
  AdminReportOut,
  AdminStatsOut,
  AdminUserOut,
  DisputeOut,
} from "@/lib/types";

export function getAdminStats(signal?: AbortSignal): Promise<AdminStatsOut> {
  return apiFetch<AdminStatsOut>("/admin/stats", { signal });
}

export function getAdminUsers(
  params: { q?: string; status?: string } = {},
  signal?: AbortSignal,
): Promise<AdminUserOut[]> {
  return apiFetch<AdminUserOut[]>("/admin/users", {
    query: { q: params.q, status: params.status },
    signal,
  });
}

export function suspendAdminUser(
  userId: string,
  reason: string,
): Promise<AdminUserOut> {
  return apiFetch<AdminUserOut>(`/admin/users/${userId}/suspend`, {
    method: "POST",
    body: { reason },
  });
}

export function reinstateAdminUser(userId: string): Promise<AdminUserOut> {
  return apiFetch<AdminUserOut>(`/admin/users/${userId}/reinstate`, {
    method: "POST",
  });
}

export function getAdminListings(
  params: { q?: string; status?: string } = {},
  signal?: AbortSignal,
): Promise<AdminListingOut[]> {
  return apiFetch<AdminListingOut[]>("/admin/listings", {
    query: { q: params.q, status: params.status },
    signal,
  });
}

export function removeAdminListing(
  productId: string,
  reason: string,
): Promise<AdminListingOut> {
  return apiFetch<AdminListingOut>(`/admin/listings/${productId}/remove`, {
    method: "POST",
    body: { reason },
  });
}

export function restoreAdminListing(productId: string): Promise<AdminListingOut> {
  return apiFetch<AdminListingOut>(`/admin/listings/${productId}/restore`, {
    method: "POST",
  });
}

export function getAdminOrders(
  params: { q?: string; status?: string } = {},
  signal?: AbortSignal,
): Promise<AdminOrderOut[]> {
  return apiFetch<AdminOrderOut[]>("/admin/orders", {
    query: { q: params.q, status: params.status },
    signal,
  });
}

export function getAdminDisputes(
  status?: string,
  signal?: AbortSignal,
): Promise<AdminDisputeOut[]> {
  return apiFetch<AdminDisputeOut[]>("/admin/disputes", {
    query: { status },
    signal,
  });
}

export function getAdminDispute(
  disputeId: string,
  signal?: AbortSignal,
): Promise<DisputeOut> {
  return apiFetch<DisputeOut>(`/admin/disputes/${disputeId}`, { signal });
}

export function transitionAdminDispute(
  disputeId: string,
  payload: AdminDisputeTransitionIn,
): Promise<DisputeOut> {
  return apiFetch<DisputeOut>(`/admin/disputes/${disputeId}/transition`, {
    method: "POST",
    body: payload,
  });
}

export function getAdminReports(
  status?: string,
  signal?: AbortSignal,
): Promise<AdminReportOut[]> {
  return apiFetch<AdminReportOut[]>("/admin/reports", {
    query: { status },
    signal,
  });
}

export function resolveAdminReport(
  reportId: string,
  payload: { status: "actioned" | "dismissed"; note?: string | null },
): Promise<AdminReportOut> {
  return apiFetch<AdminReportOut>(`/admin/reports/${reportId}/resolve`, {
    method: "POST",
    body: payload,
  });
}

export function getAdminAuditLogs(
  signal?: AbortSignal,
): Promise<AdminAuditLogOut[]> {
  return apiFetch<AdminAuditLogOut[]>("/admin/audit-logs", { signal });
}
