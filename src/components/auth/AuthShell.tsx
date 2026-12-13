import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { EditorialImage } from "@/components/ui/EditorialImage";

export interface AuthShellProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
  children: ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  imageSrc,
  imageAlt,
  imageCaption,
  children,
}: AuthShellProps) {
  return (
    <Container className="py-8 sm:py-12 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[8px] border border-line bg-surface lg:grid-cols-12">
        <div className="hidden bg-surface-muted lg:col-span-5 lg:block">
          <EditorialImage
            src={imageSrc}
            alt={imageAlt}
            caption={imageCaption}
            priority
            className="h-full min-h-[520px] rounded-none border-0"
          />
        </div>

        <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:col-span-7">
          <div className="mx-auto w-full max-w-md">
            <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-ink">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {subtitle}
            </p>
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    </Container>
  );
}
