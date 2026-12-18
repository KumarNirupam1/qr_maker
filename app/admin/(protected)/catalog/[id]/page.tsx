import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  AdminDataError,
  AdminPageLoading,
} from "@/components/admin/admin-page-states";
import {
  CatalogEditor,
  type CatalogEditorInitial,
  type CatalogEditorVersion,
} from "@/components/admin/catalog-editor";
import type { CatalogInput } from "@/lib/admin/catalog-schema";
import { loadAdminCatalogEntryData } from "@/lib/admin/page-data";

export const metadata: Metadata = {
  title: "Edit catalog entry",
};

async function CatalogEntryContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await loadAdminCatalogEntryData(id);
  if (!result.ok) {
    return <AdminDataError message={result.message} />;
  }
  if (!result.data) {
    notFound();
  }

  const { entry, versions } = result.data;
  const input: CatalogInput = {
    kind: entry.kind,
    slug: entry.slug,
    title: entry.title,
    description: entry.description,
    category: entry.category,
    sortOrder: entry.sortOrder,
    definition: entry.definition,
  };
  const initial: CatalogEditorInitial = {
    id: entry.id,
    status: entry.status,
    input,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
  const editorVersions: CatalogEditorVersion[] = versions.map((version) => ({
    id: version.id,
    version: version.version,
    snapshot: version.snapshot,
    scanEvidence: version.scanEvidence,
    actorEmail: version.actorEmail,
    createdAt: version.createdAt,
  }));

  return <CatalogEditor initial={initial} versions={editorVersions} />;
}

export default function EditAdminCatalogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageLoading label="Loading catalog entry…" />}>
      <CatalogEntryContent params={params} />
    </Suspense>
  );
}
