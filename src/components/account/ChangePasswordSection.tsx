"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { changePassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { changePasswordSchema, type ChangePasswordValues } from "@/lib/validation/auth";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Label } from "@/components/ui/Label";
import { PasswordInput, PasswordRules } from "@/components/ui/PasswordInput";
import { useToast } from "@/components/ui/Toast";

export function ChangePasswordSection() {
  const { refresh } = useAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: "", new_password: "", confirm: "" },
  });
  const passwordValue = useWatch({ control, name: "new_password" });

  const onSubmit = async (values: ChangePasswordValues) => {
    setServerError(null);
    try {
      await changePassword(values.current_password, values.new_password);
      await refresh();
      reset();
      toast({ title: "Password changed", description: "Other devices were signed out.", tone: "success" });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.detail : "Couldn't change your password. Please try again.");
    }
  };

  return (
    <section className="rounded-[8px] border border-line bg-surface p-5 sm:p-6" aria-labelledby="change-password-title">
      <div className="flex items-start gap-3">
        <KeyRound className="mt-1 h-5 w-5 text-ink-muted" aria-hidden="true" />
        <div>
          <h2 id="change-password-title" className="font-serif text-xl text-ink">
            Password
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Changing it keeps you signed in here and signs you out everywhere else.{" "}
            <Link href="/forgot-password" className="underline underline-offset-4 hover:text-ink">
              Forgot it?
            </Link>
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 grid gap-4 sm:max-w-md">
        {serverError ? (
          <div role="alert" className="rounded-[4px] border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
            {serverError}
          </div>
        ) : null}
        <div>
          <Label htmlFor="cp-current" required>
            Current password
          </Label>
          <PasswordInput id="cp-current" autoComplete="current-password" hasError={Boolean(errors.current_password)} className="mt-1.5" {...register("current_password")} />
          <FieldError message={errors.current_password?.message} />
        </div>
        <div>
          <Label htmlFor="cp-new" required>
            New password
          </Label>
          <PasswordInput id="cp-new" autoComplete="new-password" hasError={Boolean(errors.new_password)} className="mt-1.5" {...register("new_password")} />
          <PasswordRules value={passwordValue ?? ""} />
          <FieldError message={errors.new_password?.message} />
        </div>
        <div>
          <Label htmlFor="cp-confirm" required>
            Confirm new password
          </Label>
          <PasswordInput id="cp-confirm" autoComplete="new-password" hasError={Boolean(errors.confirm)} className="mt-1.5" {...register("confirm")} />
          <FieldError message={errors.confirm?.message} />
        </div>
        <div>
          <Button type="submit" variant="secondary" loading={isSubmitting}>
            Change password
          </Button>
        </div>
      </form>
    </section>
  );
}
