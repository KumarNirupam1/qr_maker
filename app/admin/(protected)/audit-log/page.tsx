import type { Metadata } from "next";
import { Suspense } from "react";

import {
  AdminDataError,
  AdminPageLoading,
} from "@/components/admin/admin-page-states";
import {
  AuditTable,
  type AuditListRow,
} from "@/components/admin/audit-table";
import { loadAdminAuditLogData } from "@/lib/admin/page-data";

export const metadata: Metadata = {
  title: "Audit log",
};

async function AuditLogContent() {
  const result = await loadAdminAuditLogData();
  if (!result.ok) {
    return <AdminDataError message={result.message} />;
  }

  const rows: AuditListRow[] = result.data.map((event) => ({
    id: event.id,
    actorEmail: event.actorEmail,
    action: event.action,
    entityType: event.entityType,
    entityId: event.entityId,
    metadata: event.metadata,
    createdAt: event.createdAt,
  }));

  return (
    <div className="grid gap-6">
      <div>
        <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
          Accountability
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Audit log
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Append-only record of owner and catalog changes. Metadata is redacted
          before persistence and never includes customer QR payloads, logos,
          Wi-Fi credentials, or per-code scan histories.
        </p>
      </div>

      <AuditTable events={rows} />
    </div>
  );
}

export default function AdminAuditLogPage() {
  return (
    <Suspense fallback={<AdminPageLoading label="Loading audit events…" />}>
      <AuditLogContent />
    </Suspense>
  );
}
