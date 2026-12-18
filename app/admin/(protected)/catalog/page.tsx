import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import {
  AdminDataError,
  AdminPageLoading,
} from "@/components/admin/admin-page-states";
import {
  CatalogTable,
  type CatalogListRow,
} from "@/components/admin/catalog-table";
import { CATALOG_KIND_LABELS } from "@/lib/admin/catalog-schema";
import { loadAdminCatalogData } from "@/lib/admin/page-data";
import { getFrameKindLabel } from "@/lib/frame-kinds";
import { CATALOG_USE_CASES, type UseCaseId } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Catalog",
};

function getUseCaseLabel(useCase: UseCaseId | null): string | null {
  if (!useCase) {
    return null;
  }
  return CATALOG_USE_CASES.find((candidate) => candidate.id === useCase)?.name ?? useCase;
}

async function CatalogContent() {
  const result = await loadAdminCatalogData();
  if (!result.ok) {
    return <AdminDataError message={result.message} />;
  }

  const rows: CatalogListRow[] = result.data.map((entry) => ({
    id: entry.id,
    title: entry.title,
    slug: entry.slug,
    kind: entry.kind,
    status: entry.status,
    category: entry.category,
    useCaseLabel: getUseCaseLabel(entry.definition.useCase),
    layoutLabel: getFrameKindLabel(entry.definition.frame.kind),
    updatedAt: entry.updatedAt,
  }));

  return (
    <div className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            {CATALOG_KIND_LABELS.template} · {CATALOG_KIND_LABELS.preset} ·{" "}
            {CATALOG_KIND_LABELS.print_kit}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Catalog
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Search and filter QR Studio-owned templates, presets, and print
            kits. Published changes create immutable versions and update the
            public gallery after cache invalidation.
          </p>
        </div>
        <Link
          href="/admin/catalog/new"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Plus className="size-4" aria-hidden="true" />
          New entry
        </Link>
      </div>

      <CatalogTable entries={rows} />
    </div>
  );
}

export default function AdminCatalogPage() {
  return (
    <Suspense fallback={<AdminPageLoading label="Loading catalog…" />}>
      <CatalogContent />
    </Suspense>
  );
}
