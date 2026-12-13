import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordClient } from "@/components/auth/ResetPasswordClient";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false },
};

export default function Page() {
  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Pick something you don't use anywhere else. Changing it signs you out on every other device."
      imageSrc="/media/editorial/hero-rack.jpg"
      imageAlt="Pre-loved clothes on a rail"
      imageCaption="Give good clothes another life."
    >
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <ResetPasswordClient />
      </Suspense>
    </AuthShell>
  );
}
