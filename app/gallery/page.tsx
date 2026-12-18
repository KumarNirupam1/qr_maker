import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";

import { CatalogGallery } from "@/components/catalog/catalog-gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import { buildPublicCatalogCards } from "@/lib/admin/catalog-public-merge";
import { CATALOG_USE_CASES, type CatalogCardModel } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Design Catalog",
  description:
    "Browse scan-verified QR templates and print kits for restaurant menus, Google reviews, UPI payments, Wi-Fi, logos, weddings, and link-in-bio pages.",
};

const GUARANTEES = [
  "Error correction H on every code",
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
          className="min-h-[380px] rounded-3xl border border-border bg-card p-5"
        >
          <div className="aspect-square w-full rounded-2xl bg-muted/60 motion-safe:animate-pulse" />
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
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
              Design Catalog
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Print-ready templates, verified to scan
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Pick a use case, preview the real render, then open it in the
              studio with the layout, payload, and label already filled in.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Open Studio
          </Link>
        </div>

        <ul className="mb-8 grid gap-2 rounded-2xl border border-border bg-card/70 p-4 text-sm text-muted-foreground sm:grid-cols-3">
          {GUARANTEES.map((item) => (
            <li key={item} className="flex items-start gap-2 leading-relaxed">
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-accent"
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

      <SiteFooter />
    </div>
  );
}
