import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginClient } from "@/components/auth/LoginClient";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to save pieces, message sellers, and manage your wardrobe."
      imageSrc="/media/editorial/hero-main.jpg"
      imageAlt="Curated pre-loved garments on a rail"
      imageCaption="Give good clothes another life."
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        }
      >
        <LoginClient />
      </Suspense>
    </AuthShell>
  );
}
