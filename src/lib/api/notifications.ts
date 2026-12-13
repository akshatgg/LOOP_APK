import { apiFetch } from "./client";
import type { NotificationOut } from "@/lib/types";

export function getNotifications(
  signal?: AbortSignal,
): Promise<NotificationOut[]> {
  return apiFetch<NotificationOut[]>("/notifications", { signal });
}

export function getUnreadNotificationsCount(
  signal?: AbortSignal,
): Promise<{ count: number }> {
  return apiFetch<{ count: number }>("/notifications/unread-count", { signal });
}

export function markNotificationRead(notificationId: string): Promise<void> {
  return apiFetch<void>(`/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export function markAllNotificationsRead(): Promise<void> {
  return apiFetch<void>("/notifications/read-all", {
    method: "POST",
  });
}
