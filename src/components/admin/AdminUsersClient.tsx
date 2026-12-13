"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminUsers,
  reinstateAdminUser,
  suspendAdminUser,
} from "@/lib/api/admin";
import { formatDate } from "@/lib/format";
import type { AdminUserOut } from "@/lib/types";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { ReasonModal } from "./ReasonModal";

export function AdminUsersClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const statusFilter = searchParams.get("status") ?? "";
  const [searchInput, setSearchInput] = useState(searchParams.get("q") ?? "");
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [suspendTarget, setSuspendTarget] = useState<AdminUserOut | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const [modalError, setModalError] = useState<unknown>(null);

  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin", "users", q, statusFilter],
    queryFn: ({ signal }) =>
      getAdminUsers(
        { q: q || undefined, status: statusFilter || undefined },
        signal,
      ),
  });

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
  };

  const suspendMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      suspendAdminUser(id, reason),
    onMutate: () => setModalError(null),
    onSuccess: async () => {
      setSuspendTarget(null);
      await invalidate();
      toast({ title: "User suspended", tone: "neutral" });
    },
    onError: (err) => setModalError(err),
  });

  const reinstateMutation = useMutation({
    mutationFn: (id: string) => reinstateAdminUser(id),
    onMutate: () => setActionError(null),
    onSuccess: async () => {
      await invalidate();
      toast({ title: "User reinstated", tone: "success" });
    },
    onError: (err) => setActionError(err),
  });

  const updateUrl = (nextQ: string, nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextQ) params.set("q", nextQ);
    if (nextStatus) params.set("status", nextStatus);
    const qs = params.toString();
    router.replace(qs ? `/admin/users?${qs}` : "/admin/users", {
      scroll: false,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-ink">Users</h1>
          <p className="text-xs text-ink-muted">
            {users.length} {users.length === 1 ? "member" : "members"} shown
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = searchInput.trim();
            setQ(trimmed);
            updateUrl(trimmed, statusFilter);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email..."
            aria-label="Search users"
            className="h-9 w-52 text-xs"
          />
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => updateUrl(q, e.target.value)}
            className="h-9 w-36 text-xs"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
          <Button type="submit" variant="secondary" size="sm">
            Filter
          </Button>
        </form>
      </div>

      <ApiErrorAlert error={actionError} />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-[6px]" />
      ) : isError ? (
        <div className="space-y-3">
          <ApiErrorAlert error={error} fallbackMessage="Could not load users." />
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : users.length === 0 ? (
        <EmptyState title="No users match" description="Try another filter." />
      ) : (
        <div className="overflow-x-auto rounded-[6px] border border-line bg-surface">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-background/60 text-ink-subtle">
                <th className="px-3 py-2.5 font-semibold">Name</th>
                <th className="px-3 py-2.5 font-semibold">Email</th>
                <th className="px-3 py-2.5 font-semibold">City</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Phone</th>
                <th className="px-3 py-2.5 font-semibold">Active</th>
                <th className="px-3 py-2.5 font-semibold">Reports</th>
                <th className="px-3 py-2.5 font-semibold">Joined</th>
                <th className="px-3 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-background/40">
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/members/${u.id}`}
                        className="font-medium text-ink underline-offset-4 hover:text-sage hover:underline"
                      >
                        {u.display_name}
                      </Link>
                      {u.is_sample ? <Badge variant="outline">Sample</Badge> : null}
                      {u.role === "admin" ? (
                        <Badge variant="sage">Admin</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-ink-muted">{u.email}</td>
                  <td className="px-3 py-2.5 text-ink-muted">
                    {u.city ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      variant={u.status === "suspended" ? "danger" : "sage"}
                      className="capitalize"
                    >
                      {u.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-ink-muted">
                    {u.phone_verified ? "Verified" : "No"}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-ink">
                    {u.active_listings}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-ink">
                    {u.reports}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-ink-muted">
                    {formatDate(u.created_at)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {u.role === "admin" ? (
                      <span className="text-ink-subtle">—</span>
                    ) : u.status === "active" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="min-h-8 px-2.5 text-xs text-danger hover:bg-danger/10"
                        onClick={() => {
                          setModalError(null);
                          setSuspendTarget(u);
                        }}
                      >
                        Suspend
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="min-h-8 px-2.5 text-xs"
                        loading={reinstateMutation.isPending}
                        onClick={() => reinstateMutation.mutate(u.id)}
                      >
                        Reinstate
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ReasonModal
        open={suspendTarget !== null}
        onClose={() => setSuspendTarget(null)}
        title={
          suspendTarget
            ? `Suspend ${suspendTarget.display_name}`
            : "Suspend user"
        }
        description="Suspending invalidates active sessions and pauses their account."
        label="Reason"
        placeholder="Explain why this account is being suspended..."
        confirmLabel="Suspend user"
        pending={suspendMutation.isPending}
        error={modalError}
        onConfirm={(reason) =>
          suspendTarget &&
          suspendMutation.mutate({ id: suspendTarget.id, reason })
        }
      />
    </div>
  );
}
