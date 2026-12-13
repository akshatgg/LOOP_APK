import { apiFetch } from "./client";
import type { ReportIn } from "@/lib/types";

export function createReport(
  payload: ReportIn,
): Promise<{ ok: boolean; duplicate: boolean }> {
  return apiFetch<{ ok: boolean; duplicate: boolean }>("/reports", {
    method: "POST",
    body: payload,
  });
}
