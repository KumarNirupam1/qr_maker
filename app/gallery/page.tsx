import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { CatalogGallery } from "@/components/catalog/catalog-gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import { buildPublicCatalogCards } from "@/lib/admin/catalog-public-merge";
import { CATALOG_USE_CASES, type CatalogCardModel } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Design Catalog",
  description:
    "Browse scan-verified QR templates and print kits for restaurant menus, Google reviews, UPI payments, Wi-Fi, logos, weddings, and link-in-bio pages.",
};

const GUARANTEES = [
  "Error correction H locked on every code",
  "4-module quiet zone protected in print layouts",
  "Scan-checked at full size, 50%, 25%, and 1px blur",
];

const USE_CASES = CATALOG_USE_CASES.map((useCase) => ({
  id: useCase.id,
  label: useCase.filterLabel,
}));

async function GalleryCatalog() {
  const rows = await getPublicCatalogRows();
  const templates: CatalogCardModel[] = buildPublicCatalogCards(rows);
  return <CatalogGallery templates={templates} useCases={USE_CASES} />;
}

function GalleryLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading design catalog…"
      role="status"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="min-h-[380px] rounded-[1.75rem] border border-white/80 bg-white/55 p-4 shadow-[0_24px_60px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl"
        >
          <div className="aspect-[4/3] w-full rounded-[1.25rem] bg-muted/55 motion-safe:animate-pulse" />
          <div className="mt-4 h-4 w-32 rounded-full bg-muted motion-safe:animate-pulse" />
          <div className="mt-3 h-3 w-full rounded-full bg-muted/70 motion-safe:animate-pulse" />
          <div className="mt-2 h-3 w-2/3 rounded-full bg-muted/70 motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export default function GalleryPage() {
  return (
    <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
      <SiteHeader />

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pt-32 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] bg-[radial-gradient(ellipse_at_18%_0%,rgba(109,74,255,0.13),transparent_52%),radial-gradient(ellipse_at_82%_8%,rgba(155,216,255,0.28),transparent_50%)]"
        />

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/65 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase shadow-[0_8px_20px_-14px_rgba(56,22,120,0.5)] backdrop-blur">
              Design catalog
            </span>
            <h1 className="mt-4 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.055em] text-balance text-ink sm:text-5xl lg:text-[3.35rem]">
              Print-ready templates,{" "}
              <span className="text-gradient-qora">verified to scan.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Pick a use case, preview the real renderer output, and open it in
              the studio with layout, payload, and CTA label already filled in.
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

        <ul className="mb-8 grid overflow-hidden rounded-[1.5rem] border border-white/80 bg-white/60 text-xs text-muted-foreground shadow-[0_24px_60px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl sm:grid-cols-3 sm:divide-x sm:divide-white/80">
          {GUARANTEES.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 border-b border-white/80 px-5 py-4 leading-relaxed last:border-b-0 sm:border-b-0"
            >
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-qora"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <Suspense fallback={<GalleryLoading />}>
          <GalleryCatalog />
        </Suspense>
      </main>

      <SiteFooter withArt />
    </div>
  );
}
