import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupClient } from "@/components/auth/SignupClient";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Create an account",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Join LOOP"
      subtitle="Buy pre-loved clothes with real measurements, or list pieces from your own wardrobe."
      imageSrc="/media/editorial/sell-wardrobe.jpg"
      imageAlt="Organised pre-loved wardrobe"
      imageCaption="Buy pre-loved. Know exactly what you're getting."
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        }
      >
        <SignupClient />
      </Suspense>
    </AuthShell>
  );
}
