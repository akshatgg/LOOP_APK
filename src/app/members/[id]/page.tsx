import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { serverFetch } from "@/lib/api/server";
import type { PublicProfile } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { MemberProfileClient } from "@/components/members/MemberProfileClient";

interface MemberPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: MemberPageProps): Promise<Metadata> {
  const { id } = await params;
  const profile = await serverFetch<PublicProfile>(`/users/${id}`);
  if (!profile) {
    return { title: "Member not found" };
  }
  return {
    title: profile.display_name,
    description:
      profile.bio ??
      `${profile.display_name}'s wardrobe and reviews on LOOP.`,
  };
}

function MemberFallback() {
  return (
    <Container className="py-10">
      <Skeleton className="h-52 w-full rounded-[8px]" />
      <Skeleton className="mt-8 h-10 w-64" />
      <Skeleton className="mt-4 h-64 w-full rounded-[8px]" />
    </Container>
  );
}

async function MemberPageContent({ params }: MemberPageProps) {
  const { id } = await params;
  const profile = await serverFetch<PublicProfile>(`/users/${id}`);

  if (!profile) {
    notFound();
  }

  return <MemberProfileClient profile={profile} />;
}

export default function MemberPage({ params }: MemberPageProps) {
  return (
    <Suspense fallback={<MemberFallback />}>
      <MemberPageContent params={params} />
    </Suspense>
  );
}
