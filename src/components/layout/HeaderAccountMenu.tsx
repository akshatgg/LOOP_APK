"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  MessageSquare,
  Shield,
  Store,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

export function HeaderAccountMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (!user) {
    // Send people back to the page they were on after signing in / joining.
    const next =
      pathname && !["/login", "/signup", "/forgot-password", "/reset-password"].includes(pathname)
        ? `?next=${encodeURIComponent(pathname)}`
        : "";
    return (
      <div className="hidden items-center gap-1.5 md:flex">
        <Link
          href={`/login${next}`}
          className="inline-flex h-11 items-center gap-2 rounded-[4px] px-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
        >
          <UserIcon className="h-[19px] w-[19px]" strokeWidth={1.75} aria-hidden="true" />
          <span>Sign in</span>
        </Link>
        <Link
          href={`/signup${next}`}
          className="inline-flex h-10 items-center rounded-[4px] bg-ink px-3.5 text-sm font-medium text-surface transition-colors duration-150 hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
        >
          Join LOOP
        </Link>
      </div>
    );
  }

  const initial = user.display_name.trim().slice(0, 1).toUpperCase() || "L";

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setOpen(false);
      router.push("/");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Account menu"
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-11 items-center justify-center gap-2 rounded-[4px] px-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line-strong bg-surface-muted text-xs font-semibold text-ink">
          {user.avatar_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={user.avatar_url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            initial
          )}
        </span>
        <span className="hidden max-w-24 truncate lg:inline">
          {user.display_name}
        </span>
        <ChevronDown
          className="h-3.5 w-3.5 text-ink-subtle"
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account navigation"
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-[8px] border border-line-strong bg-surface py-1.5 shadow-lg"
        >
          <div className="border-b border-line px-3.5 py-2.5">
            <p className="truncate text-sm font-medium text-ink">
              {user.display_name}
            </p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              role="menuitem"
              href="/account"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink transition-colors duration-150 hover:bg-surface-muted"
            >
              <UserIcon className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              Account
            </Link>
            <Link
              role="menuitem"
              href="/seller"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink transition-colors duration-150 hover:bg-surface-muted"
            >
              <Store className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              Selling
            </Link>
            <Link
              role="menuitem"
              href="/inbox"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink transition-colors duration-150 hover:bg-surface-muted"
            >
              <MessageSquare
                className="h-4 w-4 text-ink-muted"
                aria-hidden="true"
              />
              Messages
            </Link>
            {user.role === "admin" ? (
              <Link
                role="menuitem"
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink transition-colors duration-150 hover:bg-surface-muted"
              >
                <Shield
                  className="h-4 w-4 text-sage-hover"
                  aria-hidden="true"
                />
                Admin
              </Link>
            ) : null}
          </div>

          <div className="border-t border-line pt-1">
            <button
              type="button"
              role="menuitem"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-danger transition-colors duration-150 hover:bg-danger/10 disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
