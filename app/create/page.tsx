import type { Metadata } from "next";
import { Suspense } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CreateStudio } from "@/components/studio/create-studio";
import { StudioLoading } from "@/components/studio/studio-loading";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import { buildPublicStylePresets } from "@/lib/admin/catalog-public-merge";

export const metadata: Metadata = {
  title: "Create a QR Code",
  description:
    "Generate a high-resolution QR code for any link or text. Free, private, and rendered entirely in your browser.",
};

async function StudioWithManagedPresets() {
  const rows = await getPublicCatalogRows();
  return <CreateStudio presets={buildPublicStylePresets(rows)} />;
}

export default function CreatePage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 max-w-2xl lg:mb-10">
          <p className="mb-3 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Create
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Create a QR code
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Type a link or any text. Your QR code renders live, right here in
            the browser.
          </p>
        </div>

        <Suspense fallback={<StudioLoading />}>
          <StudioWithManagedPresets />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
