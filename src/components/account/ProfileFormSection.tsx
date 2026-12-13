"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { updateMe, uploadAvatar } from "@/lib/api/users";
import { AUTH_QUERY_KEY, useAuth } from "@/lib/auth";
import type { Meta, User } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";

export function ProfileFormSection({
  user,
  meta,
}: {
  user: User;
  meta: Meta | undefined;
}) {
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState(user.display_name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [state, setState] = useState(user.state ?? "");
  const [city, setCity] = useState(user.city ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<unknown>(null);
  const [avatarError, setAvatarError] = useState<unknown>(null);

  const citySuggestions = state ? (meta?.cities_by_state[state] ?? []) : [];

  const syncUser = async (updated: User) => {
    queryClient.setQueryData(AUTH_QUERY_KEY, updated);
    await refresh();
  };

  const avatarMutation = useMutation({
    mutationFn: (file: File) => uploadAvatar(file),
    onMutate: () => setAvatarError(null),
    onSuccess: async (updated) => {
      await syncUser(updated);
      toast({ title: "Profile photo updated", tone: "success" });
    },
    onError: (err) => setAvatarError(err),
  });

  const profileMutation = useMutation({
    mutationFn: () =>
      updateMe({
        display_name: displayName.trim(),
        bio: bio.trim() || null,
        city: city.trim() || null,
        state: state || null,
      }),
    onMutate: () => setProfileError(null),
    onSuccess: async (updated) => {
      await syncUser(updated);
      toast({ title: "Profile saved", tone: "success" });
    },
    onError: (err) => setProfileError(err),
  });

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    avatarMutation.mutate(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    const trimmed = displayName.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setValidationError("Display name must be between 2 and 40 characters.");
      return;
    }
    if (bio.trim().length > 500) {
      setValidationError("Bio cannot exceed 500 characters.");
      return;
    }
    profileMutation.mutate();
  };

  const initial = user.display_name.trim().slice(0, 1).toUpperCase() || "L";

  return (
    <section
      aria-label="Profile details"
      className="space-y-6 rounded-[8px] border border-line bg-surface p-5 sm:p-6"
    >
      <div>
        <h2 className="font-serif text-xl font-normal text-ink">
          Profile details
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Your display name, city, and bio appear on your public wardrobe page.
        </p>
      </div>

      {/* Avatar */}
      <div className="flex flex-wrap items-center gap-4 border-b border-line pb-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line-strong bg-surface-muted text-xl font-medium text-ink">
          {user.avatar_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={user.avatar_url}
              alt={user.display_name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initial}</span>
          )}
        </div>
        <div className="space-y-1.5">
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink">
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>
              {avatarMutation.isPending ? "Uploading..." : "Change photo"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={avatarMutation.isPending}
              onChange={handleAvatarChange}
              className="sr-only"
            />
          </label>
          <p className="text-xs text-ink-subtle">
            JPEG, PNG or WebP · at least 400 px on the short side · max 8 MB
          </p>
        </div>
      </div>

      <ApiErrorAlert error={avatarError} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ApiErrorAlert error={profileError} />
        {validationError ? <FieldError message={validationError} /> : null}

        <div>
          <Label htmlFor="profile-email">Email</Label>
          <Input
            id="profile-email"
            type="email"
            value={user.email}
            readOnly
            disabled
            className="mt-1.5 bg-surface-muted/60 text-ink-muted"
          />
          <p className="mt-1 text-xs text-ink-subtle">
            Private — never shown to other members.
          </p>
        </div>

        <div>
          <Label htmlFor="profile-name" required>
            Display name
          </Label>
          <Input
            id="profile-name"
            type="text"
            minLength={2}
            maxLength={40}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1.5"
          />
        </div>

        <div>
          <Label htmlFor="profile-bio">Bio</Label>
          <Textarea
            id="profile-bio"
            rows={3}
            maxLength={500}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share a short note about your wardrobe or what you look for..."
            className="mt-1.5"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="profile-state">State</Label>
            <Select
              id="profile-state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="mt-1.5"
            >
              <option value="">Select state</option>
              {(meta?.states ?? []).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="profile-city">City</Label>
            <Input
              id="profile-city"
              list="profile-city-options"
              maxLength={80}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bengaluru"
              className="mt-1.5"
            />
            <datalist id="profile-city-options">
              {citySuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="primary"
            loading={profileMutation.isPending}
            disabled={profileMutation.isPending}
          >
            Save profile
          </Button>
        </div>
      </form>
    </section>
  );
}
