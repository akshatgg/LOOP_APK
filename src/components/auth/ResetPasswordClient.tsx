"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkResetToken, resetPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { resetSchema, type ResetValues } from "@/lib/validation/auth";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Label } from "@/components/ui/Label";
import { PasswordInput, PasswordRules } from "@/components/ui/PasswordInput";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

export function ResetPasswordClient() {
  const token = useSearchParams().get("token") ?? "";
  const router = useRouter();
  const { refresh } = useAuth();
  const { toast } = useToast();
  const [status, setStatus] = useState<"checking" | "valid" | "invalid">(token ? "checking" : "invalid");
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    checkResetToken(token)
      .then((ok) => active && setStatus(ok ? "valid" : "invalid"))
      .catch(() => active && setStatus("invalid"));
    return () => {
      active = false;
    };
  }, [token]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { password: "", confirm: "" } });
  const passwordValue = useWatch({ control, name: "password" });

  const onSubmit = async (values: ResetValues) => {
    setServerError(null);
    try {
      await resetPassword(token, values.password);
      await refresh();
      toast({ title: "Password changed", description: "You're signed in. Other devices were signed out.", tone: "success" });
      router.replace("/account");
      router.refresh();
    } catch (err) {
      setServerError(err instanceof ApiError ? err.detail : "Couldn't change the password. Please try again.");
    }
  };

  if (status === "checking") {
    return (
      <div className="space-y-4">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (status === "invalid") {
    return (
      <div className="space-y-5">
        <div role="alert" className="rounded-[4px] border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          This reset link has expired or was already used.
        </div>
        <Link
          href="/forgot-password"
          className="flex min-h-12 w-full items-center justify-center rounded-[4px] bg-ink px-5 text-sm font-medium text-surface hover:bg-ink/90"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {serverError ? (
        <div role="alert" className="rounded-[4px] border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {serverError}
        </div>
      ) : null}
      <div>
        <Label htmlFor="reset-password" required>
          New password
        </Label>
        <PasswordInput
          id="reset-password"
          autoComplete="new-password"
          autoFocus
          hasError={Boolean(errors.password)}
          className="mt-1.5"
          {...register("password")}
        />
        <PasswordRules value={passwordValue ?? ""} />
        <FieldError message={errors.password?.message} />
      </div>
      <div>
        <Label htmlFor="reset-confirm" required>
          Confirm new password
        </Label>
        <PasswordInput
          id="reset-confirm"
          autoComplete="new-password"
          hasError={Boolean(errors.confirm)}
          className="mt-1.5"
          {...register("confirm")}
        />
        <FieldError message={errors.confirm?.message} />
      </div>
      <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
        Save new password
      </Button>
    </form>
  );
}
