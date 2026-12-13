"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { getConversations } from "@/lib/api/conversations";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConversationList } from "./ConversationList";
import { ConversationThread } from "./ConversationThread";

export function InboxClient({
  activeConversationId,
}: {
  activeConversationId?: string;
}) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      const target = activeConversationId
        ? `/inbox/${activeConversationId}`
        : "/inbox";
      router.replace(`/login?next=${encodeURIComponent(target)}`);
    }
  }, [authLoading, user, router, activeConversationId]);

  const {
    data: conversations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["conversations", user?.id],
    queryFn: ({ signal }) => getConversations(signal),
    enabled: Boolean(user),
    refetchInterval: 15_000,
  });

  if (authLoading || !user) {
    return (
      <Container className="py-8">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="mt-5 h-[520px] w-full rounded-[8px]" />
      </Container>
    );
  }

  const showingThreadOnMobile = Boolean(activeConversationId);

  return (
    <Container className="py-6 sm:py-8">
      <div
        className={cn(
          "mb-4 items-baseline justify-between",
          showingThreadOnMobile ? "hidden md:flex" : "flex",
        )}
      >
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
            Inbox
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Messages and offers with buyers and sellers.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[8px] border border-line bg-surface md:grid md:h-[calc(100dvh-13rem)] md:min-h-[520px] md:grid-cols-12">
        {/* Conversation list */}
        <div
          className={cn(
            "border-line md:col-span-5 md:border-r md:overflow-y-auto lg:col-span-4",
            showingThreadOnMobile ? "hidden md:block" : "block",
          )}
        >
          <ConversationList
            conversations={conversations}
            activeId={activeConversationId}
            isLoading={isLoading}
            isError={isError}
            error={error}
            onRetry={() => void refetch()}
          />
        </div>

        {/* Thread pane */}
        <div
          className={cn(
            "md:col-span-7 md:min-h-0 md:overflow-hidden lg:col-span-8",
            showingThreadOnMobile
              ? "block h-[calc(100dvh-6.5rem)] md:h-full"
              : "hidden md:block",
          )}
        >
          {activeConversationId ? (
            <ConversationThread conversationId={activeConversationId} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[4px] bg-surface-muted text-ink-muted">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h2 className="font-serif text-xl font-normal text-ink">
                Select a conversation
              </h2>
              <p className="mt-1 max-w-xs text-sm text-ink-muted">
                Pick a thread on the left to read messages, share sizing notes,
                or respond to offers.
              </p>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
