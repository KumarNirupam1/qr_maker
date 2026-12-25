import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ExampleGallery } from "@/components/landing/example-gallery";
import { LandingFaq } from "@/components/landing/faq-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CreateStudio } from "@/components/studio/create-studio";
import { StudioLoading } from "@/components/studio/studio-loading";
import { getCatalogCardModels } from "@/lib/catalog";
import { getDodoServerConfig } from "@/lib/dodo/config";
import { isDodoProductMapConfigured } from "@/lib/dodo/product-map";

export const metadata: Metadata = {
  title: { absolute: "Qora · QR codes worth scanning" },
  description:
    "Design a QR code that looks like your brand. Scan-tested four ways in your browser, print-ready when you are — pay once in USD, no subscriptions, no expiring codes.",
};

const EXAMPLE_IDS = [
  "restaurant-menu-tent",
  "guest-wifi-tent",
  "upi-payment-standee",
  "company-logo-card",
] as const;

async function LandingStudio() {
  await connection();
  const dodoConfig = getDodoServerConfig();
  const checkoutEnabled = Boolean(
    dodoConfig?.webhookKey && isDodoProductMapConfigured(),
  );

  return <CreateStudio checkoutEnabled={checkoutEnabled} />;
}

export default function Home() {
  const examples = EXAMPLE_IDS.flatMap((id) => {
    const model = getCatalogCardModels().find((item) => item.id === id);
    return model ? [model] : [];
  });

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section
          id="studio"
          aria-labelledby="home-heading"
          className="mx-auto w-full max-w-[84rem] scroll-mt-16 px-4 pt-8 pb-14 sm:px-6 lg:px-8 lg:pt-10"
        >
          <div className="mb-6 max-w-3xl lg:mb-8">
            <h1
              id="home-heading"
              className="text-3xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-foreground sm:text-4xl lg:text-[2.75rem]"
            >
              Design a QR code people want to scan.
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Style it, test it four ways in your browser, and print it — pay
              once, with no account and no uploads.
            </p>
          </div>

          <Suspense fallback={<StudioLoading />}>
            <LandingStudio />
          </Suspense>
        </section>

        <section
          aria-labelledby="examples-heading"
          className="border-t border-border bg-background py-16 sm:py-20"
        >
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Examples
                </p>
                <h2
                  id="examples-heading"
                  className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl"
                >
                  Start from a real example.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Menu, Wi-Fi, payment, and a company card. Load one into the
                  studio, then replace the demo details with yours.
                </p>
              </div>
            </div>

            <ExampleGallery examples={examples} />
          </div>
        </section>

        <LandingFaq />
      </main>

      <SiteFooter />
    </div>
  );
}
