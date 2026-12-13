import { apiFetch } from "./client";
import type {
  MeUpdate,
  Paginated,
  PhoneStartOut,
  ProductCard,
  PublicProfile,
  ReviewOut,
  User,
  UserMeasurementsMap,
} from "@/lib/types";

export function getPublicProfile(
  userId: string,
  signal?: AbortSignal,
): Promise<PublicProfile> {
  return apiFetch<PublicProfile>(`/users/${userId}`, { signal });
}

export function getUserListings(
  userId: string,
  page = 1,
  pageSize = 24,
  signal?: AbortSignal,
): Promise<Paginated<ProductCard>> {
  return apiFetch<Paginated<ProductCard>>(`/users/${userId}/listings`, {
    query: { page, page_size: pageSize },
    signal,
  });
}

export function getUserReviews(
  userId: string,
  signal?: AbortSignal,
): Promise<ReviewOut[]> {
  return apiFetch<ReviewOut[]>(`/users/${userId}/reviews`, { signal });
}

export function getMyMeasurements(
  signal?: AbortSignal,
): Promise<{ measurements: UserMeasurementsMap }> {
  return apiFetch<{ measurements: UserMeasurementsMap }>("/me/measurements", {
    signal,
  });
}

export function putMyMeasurements(
  measurements: Record<string, Record<string, number | null>>,
): Promise<{ measurements: UserMeasurementsMap }> {
  return apiFetch<{ measurements: UserMeasurementsMap }>("/me/measurements", {
    method: "PUT",
    body: { measurements },
  });
}

export function updateMe(payload: MeUpdate): Promise<User> {
  return apiFetch<User>("/me", {
    method: "PATCH",
    body: payload,
  });
}

export function uploadAvatar(file: File): Promise<User> {
  const formData = new FormData();
  formData.append("file", file);
  return apiFetch<User>("/me/avatar", {
    method: "POST",
    formData,
  });
}

export function startPhoneVerification(phone: string): Promise<PhoneStartOut> {
  return apiFetch<PhoneStartOut>("/me/phone/start", {
    method: "POST",
    body: { phone },
  });
}

export function verifyPhoneCode(code: string): Promise<User> {
  return apiFetch<User>("/me/phone/verify", {
    method: "POST",
    body: { code },
  });
}
