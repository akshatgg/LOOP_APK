import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordClient } from "@/components/auth/ForgotPasswordClient";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false },
};

export default function Page() {
  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter the email you signed up with and we'll send you a link to choose a new password."
      imageSrc="/media/editorial/hero-rack.jpg"
      imageAlt="Pre-loved clothes on a rail"
      imageCaption="Give good clothes another life."
    >
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <ForgotPasswordClient />
      </Suspense>
    </AuthShell>
  );
}
