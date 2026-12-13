"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

/** Signed-in people who open /login or /signup are sent on to where they were going. */
export function useRedirectIfSignedIn(nextPath: string) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!isLoading && user) router.replace(nextPath);
  }, [isLoading, user, nextPath, router]);
  return { user, isLoading };
}
