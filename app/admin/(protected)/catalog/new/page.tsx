import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminPageLoading } from "@/components/admin/admin-page-states";
import { CatalogEditor } from "@/components/admin/catalog-editor";
import { requireOwnerPage } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "New catalog entry",
};

async function NewCatalogContent() {
  await requireOwnerPage();
  return <CatalogEditor initial={null} versions={[]} />;
}

export default function NewAdminCatalogPage() {
  return (
    <Suspense fallback={<AdminPageLoading label="Loading catalog editor…" />}>
      <NewCatalogContent />
    </Suspense>
  );
}
