import { Suspense } from "react";
import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LOOP — Pre-loved fashion, honestly listed",
    template: "%s · LOOP",
  },
  description:
    "Give good clothes another life. Buy pre-loved fashion from real wardrobes across India with garment measurements and seller-declared condition cards.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-ink">
        <Providers>
          <Suspense
            fallback={
              <header className="sticky top-0 z-40 h-16 border-b border-line bg-surface" />
            }
          >
            <SiteHeader />
          </Suspense>
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <SiteFooter />
          <Suspense fallback={null}>
            <MobileTabBar />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
