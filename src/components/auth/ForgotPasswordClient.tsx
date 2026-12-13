"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { requestPasswordReset, type ForgotPasswordResult } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { forgotSchema, type ForgotValues } from "@/lib/validation/auth";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export function ForgotPasswordClient() {
  const [result, setResult] = useState<ForgotPasswordResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });

  const onSubmit = async (values: ForgotValues) => {
    setServerError(null);
    try {
      setResult(await requestPasswordReset(values.email.trim()));
    } catch (err) {
      setServerError(err instanceof ApiError ? err.detail : "Couldn't send the link right now. Please try again.");
    }
  };

  if (result) {
    return (
      <div className="space-y-5">
        <div className="flex gap-3 rounded-[8px] border border-line bg-surface-muted/60 p-4">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-sage" aria-hidden="true" />
          <div className="text-sm leading-relaxed text-ink">
            <p>{result.message}</p>
            <p className="mt-1 text-ink-muted">
              Sent to <span className="font-medium text-ink">{getValues("email")}</span>. The link works once and expires in 30 minutes.
            </p>
          </div>
        </div>
        {result.email_simulated ? (
          <div className="rounded-[8px] border border-dashed border-line-strong p-4 text-sm">
            <p className="font-medium text-ink">Email is simulated in this preview</p>
            {result.dev_reset_url ? (
              <p className="mt-1 text-ink-muted">
                No email was sent. Because you&apos;re on the machine running LOOP, here is the link:{" "}
                <Link href={result.dev_reset_url} className="font-medium text-ink underline underline-offset-4">
                  Choose a new password
                </Link>
              </p>
            ) : (
              <p className="mt-1 text-ink-muted">
                No email was sent. The person running this preview can find the reset link in the API log.
              </p>
            )}
          </div>
        ) : null}
        <p className="text-center text-sm text-ink-muted">
          <Link href="/login" className="font-medium text-ink underline underline-offset-4 hover:text-sage">
            Back to sign in
          </Link>
        </p>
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
        <Label htmlFor="forgot-email" required>
          Email
        </Label>
        <Input
          id="forgot-email"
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
      <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
        Send reset link
      </Button>
      <p className="pt-2 text-center text-sm text-ink-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4 hover:text-sage">
          Sign in
        </Link>
      </p>
    </form>
  );
}
