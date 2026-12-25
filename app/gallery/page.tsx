import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CatalogGallery } from "@/components/catalog/catalog-gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { qoraButtonClass } from "@/components/ui/qora-button";
import {
  CATALOG_USE_CASES,
  getCatalogCardModels,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse scan-checked QR templates for menus, Wi-Fi, payments, reviews, and events. Open any design in the studio and make it yours.",
};

export default function GalleryPage() {
  const templates = getCatalogCardModels();
  const useCases = CATALOG_USE_CASES.map((useCase) => ({
    id: useCase.id,
    label: useCase.filterLabel,
  }));

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Gallery
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-balance text-foreground sm:text-4xl">
              Pick a design. Make it yours.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Live-rendered templates for real uses. Open one in the studio to
              set your link, colours, logo, and frame — ScanCheck runs
              automatically on download.
            </p>
          </div>
          <Link
            href="/create"
            className={qoraButtonClass({
              size: "md",
              className: "shrink-0 self-start sm:self-end",
            })}
          >
            Open Studio
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <CatalogGallery templates={templates} useCases={useCases} />
      </main>

      <SiteFooter />
    </div>
  );
}
