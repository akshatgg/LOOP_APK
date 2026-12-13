"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { getMeta } from "@/lib/api/catalog";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { AddressesSection } from "./AddressesSection";
import { ChangePasswordSection } from "./ChangePasswordSection";
import { PhoneVerificationSection } from "./PhoneVerificationSection";
import { ProfileFormSection } from "./ProfileFormSection";

export function ProfileClient() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: () => getMeta(),
    staleTime: 5 * 60_000,
  });

  if (!user) return null;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.push("/");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
          Profile &amp; addresses
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage your public profile, phone verification, and delivery addresses.
        </p>
      </div>

      <ProfileFormSection key={user.id} user={user} meta={meta} />

      <PhoneVerificationSection user={user} />

      <ChangePasswordSection />

      <AddressesSection meta={meta} />

      <div className="flex items-center justify-between rounded-[8px] border border-line bg-surface p-5">
        <div>
          <p className="text-sm font-medium text-ink">Session</p>
          <p className="text-xs text-ink-muted">
            Sign out of your LOOP account on this browser.
          </p>
        </div>
        <Button
          variant="secondary"
          loading={loggingOut}
          onClick={() => void handleLogout()}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log out
        </Button>
      </div>
    </div>
  );
}
