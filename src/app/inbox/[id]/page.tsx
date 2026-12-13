import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { InboxClient } from "@/components/inbox/InboxClient";

export const metadata: Metadata = {
  title: "Conversation",
};

function InboxFallback() {
  return (
    <Container className="py-8">
      <Skeleton className="h-9 w-40" />
      <Skeleton className="mt-5 h-[520px] w-full rounded-[8px]" />
    </Container>
  );
}

async function InboxThreadContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InboxClient activeConversationId={id} />;
}

export default function InboxThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<InboxFallback />}>
      <InboxThreadContent params={params} />
    </Suspense>
  );
}
