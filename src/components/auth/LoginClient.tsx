"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { login as apiLogin } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import {
  loginSchema,
  sanitizeNextPath,
  type LoginValues,
} from "@/lib/validation/auth";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useRedirectIfSignedIn } from "@/lib/useRedirectIfSignedIn";
import { Label } from "@/components/ui/Label";

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const nextPath = sanitizeNextPath(searchParams.get("next"));
  useRedirectIfSignedIn(nextPath);
  const justReset = searchParams.get("reset") === "1";
  const signupHref =
    nextPath !== "/"
      ? `/signup?next=${encodeURIComponent(nextPath)}`
      : "/signup";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    try {
      await apiLogin({ ...values, email: values.email.trim() });
      await refresh();
      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.detail
          : "Could not sign in right now. Please try again.",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {justReset ? (
        <div role="status" className="rounded-[4px] border border-sage/30 bg-sage-soft px-3.5 py-2.5 text-sm text-ink">
          Your password was changed. Sign in with the new one.
        </div>
      ) : null}
      {serverError ? (
        <div
          role="alert"
          className="rounded-[4px] border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
        >
          {serverError}
        </div>
      ) : null}

      <div>
        <Label htmlFor="login-email" required>
          Email
        </Label>
        <Input
          id="login-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          placeholder="you@example.com"
          hasError={Boolean(errors.email)}
          className="mt-1.5"
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="login-password" required>
            Password
          </Label>
          <Link
            href="/forgot-password"
            className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          hasError={Boolean(errors.password)}
          className="mt-1.5"
          {...register("password")}
        />
        <FieldError message={errors.password?.message} />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={isSubmitting}
        className="w-full"
      >
        Sign in
      </Button>

      <p className="pt-2 text-center text-sm text-ink-muted">
        New to LOOP?{" "}
        <Link
          href={signupHref}
          className="font-medium text-ink underline underline-offset-4 hover:text-sage"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
