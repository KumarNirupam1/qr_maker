import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CreateStudio } from "@/components/studio/create-studio";
import { StudioLoading } from "@/components/studio/studio-loading";
import { getDodoServerConfig } from "@/lib/dodo/config";
import { isDodoProductMapConfigured } from "@/lib/dodo/product-map";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Design a scan-verified static QR code in your browser. Pick a shape style, add colors, a logo or frame, check it, and download.",
};

async function StudioWithCheckout() {
  await connection();
  const dodoConfig = getDodoServerConfig();
  const checkoutEnabled = Boolean(
    dodoConfig?.webhookKey && isDodoProductMapConfigured(),
  );

  return <CreateStudio checkoutEnabled={checkoutEnabled} variant="steps" />;
}

export default function CreatePage() {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[84rem] flex-1 px-4 pt-8 pb-16 sm:px-6 lg:px-8 lg:pt-10">
        <div className="mb-6 max-w-3xl lg:mb-8">
          <h1 className="text-3xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-foreground sm:text-4xl lg:text-[2.75rem]">
            Make a QR code people want to scan.
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Pick a style, add your content, and check it before you print.
            Everything renders in your browser — no uploads, no expiry.
          </p>
        </div>

        <Suspense fallback={<StudioLoading />}>
          <StudioWithCheckout />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
