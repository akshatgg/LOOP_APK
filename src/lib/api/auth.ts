import { apiFetch, ApiError } from "./client";
import type { AuthResponse, User } from "@/lib/types";

export interface SignupInput {
  email: string;
  password: string;
  display_name: string;
  city?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function getMe(): Promise<User | null> {
  try {
    return await apiFetch<User>("/auth/me");
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return null;
    }
    throw err;
  }
}

export async function signup(input: SignupInput): Promise<User> {
  const res = await apiFetch<AuthResponse | User>("/auth/signup", {
    method: "POST",
    body: input,
  });
  return "user" in res ? res.user : res;
}

export async function login(input: LoginInput): Promise<User> {
  const res = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: input,
  });
  return res.user;
}

export async function logout(): Promise<void> {
  await apiFetch<void>("/auth/logout", {
    method: "POST",
  });
}

export interface ForgotPasswordResult {
  sent: boolean;
  message: string;
  dev_reset_url: string | null;
  email_simulated: boolean;
}

export async function requestPasswordReset(email: string): Promise<ForgotPasswordResult> {
  return apiFetch<ForgotPasswordResult>("/auth/forgot-password", { method: "POST", body: { email } });
}

export async function checkResetToken(token: string): Promise<boolean> {
  const res = await apiFetch<{ valid: boolean }>(`/auth/reset-password/${encodeURIComponent(token)}`);
  return res.valid;
}

export async function resetPassword(token: string, password: string): Promise<User> {
  const res = await apiFetch<AuthResponse>("/auth/reset-password", { method: "POST", body: { token, password } });
  return res.user;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<User> {
  const res = await apiFetch<AuthResponse>("/auth/change-password", {
    method: "POST",
    body: { current_password: currentPassword, new_password: newPassword },
  });
  return res.user;
}
