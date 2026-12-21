import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CreateStudio } from "@/components/studio/create-studio";
import { StudioLoading } from "@/components/studio/studio-loading";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import { buildPublicStylePresets } from "@/lib/admin/catalog-public-merge";
import { getDodoServerConfig } from "@/lib/dodo/config";
import { isDodoProductMapConfigured } from "@/lib/dodo/product-map";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Design a textured, scan-verified static QR code in your browser. Pick a style, add a logo or frame, and download when it passes ScanCheck.",
};

async function StudioWithManagedPresets() {
  await connection();
  const rows = await getPublicCatalogRows();
  const dodoConfig = getDodoServerConfig();
  const checkoutEnabled = Boolean(
    dodoConfig?.webhookKey && isDodoProductMapConfigured(),
  );

  return (
    <CreateStudio
      presets={buildPublicStylePresets(rows)}
      checkoutEnabled={checkoutEnabled}
    />
  );
}

export default function CreatePage() {
  return (
    <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
      <SiteHeader />

      <main className="relative mx-auto w-full max-w-[88rem] flex-1 px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pt-32 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_20%_0%,rgba(109,74,255,0.14),transparent_55%),radial-gradient(ellipse_at_80%_10%,rgba(155,216,255,0.3),transparent_50%)]"
        />

        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end lg:mb-9">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/65 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase shadow-[0_8px_20px_-14px_rgba(56,22,120,0.5)] backdrop-blur">
              Studio
            </span>
            <h1 className="mt-4 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.055em] text-balance text-ink sm:text-5xl lg:text-[3.35rem]">
              Make a QR people{" "}
              <span className="text-gradient-qora">want to scan.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Pick a style, add your content, and check every detail before you
              print. Everything renders live in your browser — no uploads, no
              expiry.
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/85 bg-white/65 px-3.5 py-2 font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase shadow-[0_8px_20px_-14px_rgba(56,22,120,0.45)] backdrop-blur sm:self-end">
            <ShieldCheck className="size-3.5 text-qora" aria-hidden="true" />
            Browser-only · ECC H · 0 uploads
          </div>
        </div>

        <Suspense fallback={<StudioLoading />}>
          <StudioWithManagedPresets />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
