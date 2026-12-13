"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signup as apiSignup } from "@/lib/api/auth";
import { getMeta } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import {
  sanitizeNextPath,
  signupSchema,
  type SignupValues,
} from "@/lib/validation/auth";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { PasswordInput, PasswordRules } from "@/components/ui/PasswordInput";
import { useRedirectIfSignedIn } from "@/lib/useRedirectIfSignedIn";
import { Label } from "@/components/ui/Label";

const FALLBACK_LAUNCH_CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
];

export function SignupClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const nextPath = sanitizeNextPath(searchParams.get("next"));
  const loginHref =
    nextPath !== "/" ? `/login?next=${encodeURIComponent(nextPath)}` : "/login";

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: async () => {
      try {
        return await getMeta();
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  });

  const cities =
    meta?.launch_cities && meta.launch_cities.length > 0
      ? meta.launch_cities
      : FALLBACK_LAUNCH_CITIES;

  useRedirectIfSignedIn(nextPath);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      display_name: "",
      email: "",
      password: "",
      city: "",
    },
  });
  const passwordValue = useWatch({ control, name: "password" });

  const onSubmit = async (values: SignupValues) => {
    setServerError(null);
    try {
      await apiSignup({
        display_name: values.display_name.trim(),
        email: values.email.trim(),
        password: values.password,
        city: values.city?.trim() ? values.city.trim() : undefined,
      });
      await refresh();
      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.detail
          : "Could not create your account right now. Please try again.",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {serverError ? (
        <div
          role="alert"
          className="rounded-[4px] border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
        >
          {serverError}
        </div>
      ) : null}

      <div>
        <Label htmlFor="signup-display-name" required>
          Display name
        </Label>
        <Input
          id="signup-display-name"
          type="text"
          autoComplete="name"
          placeholder="How other members see you"
          hasError={Boolean(errors.display_name)}
          className="mt-1.5"
          {...register("display_name")}
        />
        <FieldError message={errors.display_name?.message} />
      </div>

      <div>
        <Label htmlFor="signup-email" required>
          Email
        </Label>
        <Input
          id="signup-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          hasError={Boolean(errors.email)}
          className="mt-1.5"
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div>
        <Label htmlFor="signup-password" required>
          Password
        </Label>
        <PasswordInput
          id="signup-password"
          autoComplete="new-password"
          placeholder="At least 8 characters, a letter and a number"
          hasError={Boolean(errors.password)}
          className="mt-1.5"
          {...register("password")}
        />
        <PasswordRules value={passwordValue ?? ""} />
        <FieldError message={errors.password?.message} />
      </div>

      <div>
        <Label htmlFor="signup-city">City (optional)</Label>
        <Input
          id="signup-city"
          type="text"
          list="signup-launch-cities"
          autoComplete="address-level2"
          placeholder="e.g. Bengaluru"
          hasError={Boolean(errors.city)}
          className="mt-1.5"
          {...register("city")}
        />
        <datalist id="signup-launch-cities">
          {cities.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
        <FieldError message={errors.city?.message} />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={isSubmitting}
        className="w-full"
      >
        Create account
      </Button>

      <p className="text-center text-xs leading-relaxed text-ink-subtle">
        By creating an account you agree to list honestly and to pay only through LOOP checkout.
        Read <Link href="/buyer-protection" className="underline underline-offset-2 hover:text-ink">buyer protection</Link>.
      </p>

      <p className="pt-2 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-ink underline underline-offset-4 hover:text-sage"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
