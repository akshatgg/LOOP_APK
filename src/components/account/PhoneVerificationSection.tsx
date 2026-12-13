"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Phone } from "lucide-react";
import { startPhoneVerification, verifyPhoneCode } from "@/lib/api/users";
import { AUTH_QUERY_KEY, useAuth } from "@/lib/auth";
import type { PhoneStartOut, User } from "@/lib/types";
import { stripIndianPhone } from "@/lib/validation/address";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { useToast } from "@/components/ui/Toast";

export function PhoneVerificationSection({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  const { toast } = useToast();

  const [changing, setChanging] = useState(!user.phone_verified);
  const [phoneInput, setPhoneInput] = useState("");
  const [challenge, setChallenge] = useState<PhoneStartOut | null>(null);
  const [code, setCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<unknown>(null);

  const startMutation = useMutation({
    mutationFn: (formattedPhone: string) =>
      startPhoneVerification(formattedPhone),
    onMutate: () => setApiError(null),
    onSuccess: (res) => {
      setChallenge(res);
      setCode("");
      toast({
        title: res.simulated ? "Verification code generated" : "OTP sent",
        tone: "success",
      });
    },
    onError: (err) => setApiError(err),
  });

  const verifyMutation = useMutation({
    mutationFn: (otp: string) => verifyPhoneCode(otp),
    onMutate: () => setApiError(null),
    onSuccess: async (updatedUser) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, updatedUser);
      await refresh();
      setChallenge(null);
      setChanging(false);
      setPhoneInput("");
      setCode("");
      toast({ title: "Phone verified", tone: "success" });
    },
    onError: (err) => setApiError(err),
  });

  const handleStart = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    const digits = stripIndianPhone(phoneInput);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setValidationError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    startMutation.mutate(`+91${digits}`);
  };

  const handleVerify = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setValidationError("Enter the 6-digit verification code.");
      return;
    }
    verifyMutation.mutate(trimmed);
  };

  return (
    <section
      aria-label="Phone verification"
      className="space-y-4 rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          <h2 className="font-serif text-xl font-normal text-ink">
            Phone verification
          </h2>
        </div>
        {user.phone_verified ? (
          <Badge variant="sage">Phone verified</Badge>
        ) : null}
      </div>

      <p className="text-xs leading-relaxed text-ink-muted">
        It confirms you control this number. It isn&apos;t an identity check.
        Your number is kept private and never shown on listings.
      </p>

      {user.phone_verified && !changing ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-sage/30 bg-sage-soft/30 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-ink">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-sage-hover"
              aria-hidden="true"
            />
            <span>
              Phone verified
              {user.phone_masked ? (
                <span className="ml-1.5 font-medium tabular-nums">
                  ({user.phone_masked})
                </span>
              ) : null}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setChanging(true);
              setChallenge(null);
              setValidationError(null);
              setApiError(null);
            }}
          >
            Update number
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <ApiErrorAlert error={apiError} />
          {validationError ? <FieldError message={validationError} /> : null}

          <form onSubmit={handleStart} noValidate className="flex flex-wrap gap-3">
            <div className="min-w-52 flex-1">
              <Label htmlFor="verify-phone" required>
                Indian mobile number
              </Label>
              <Input
                id="verify-phone"
                type="tel"
                inputMode="tel"
                placeholder="98765 43210"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="mt-1.5 tabular-nums"
              />
            </div>
            <div className="flex items-end gap-2">
              <Button
                type="submit"
                variant="secondary"
                loading={startMutation.isPending}
                disabled={startMutation.isPending}
              >
                {challenge ? "Resend code" : "Send code"}
              </Button>
              {user.phone_verified ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setChanging(false);
                    setChallenge(null);
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>

          {challenge ? (
            <div className="space-y-4 border-t border-line pt-4">
              {challenge.simulated && challenge.dev_code ? (
                <div
                  role="status"
                  className="rounded-[4px] border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-ink"
                >
                  SMS is simulated in this preview — your code is{" "}
                  <strong className="font-semibold tabular-nums">
                    {challenge.dev_code}
                  </strong>
                </div>
              ) : (
                <p className="text-xs text-ink-muted">
                  Code sent to {challenge.phone_masked}.
                </p>
              )}

              <form
                onSubmit={handleVerify}
                noValidate
                className="flex flex-wrap items-end gap-3"
              >
                <div className="w-44">
                  <Label htmlFor="verify-otp" required>
                    6-digit code
                  </Label>
                  <Input
                    id="verify-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="mt-1.5 tracking-[0.2em] tabular-nums"
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  loading={verifyMutation.isPending}
                  disabled={verifyMutation.isPending}
                >
                  Verify number
                </Button>
              </form>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
