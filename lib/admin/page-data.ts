import "server-only";

import { requireOwnerPage } from "@/lib/admin/auth";
import {
  getCatalogEntryDetail,
  listAuditEvents,
  listCatalogEntries,
  type AdminAuditEvent,
  type CatalogEntry,
  type CatalogEntryDetail,
} from "@/lib/admin/catalog-service";

export type AdminPageDataResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

function errorCode(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }
  return "unknown";
}

async function loadAuthorized<T>(
  area: string,
  loader: () => Promise<T>,
): Promise<AdminPageDataResult<T>> {
  await requireOwnerPage();
  try {
    return { ok: true, data: await loader() };
  } catch (error) {
    console.error("Admin page data load failed.", {
      area,
      code: errorCode(error),
    });
    return {
      ok: false,
      message:
        "The admin database could not be reached. Check the Neon connection and try again. Customer QR creation is unaffected.",
    };
  }
}

export interface AdminOverviewData {
  entries: CatalogEntry[];
  recentEvents: AdminAuditEvent[];
}

export function loadAdminOverviewData(): Promise<
  AdminPageDataResult<AdminOverviewData>
> {
  return loadAuthorized("overview", async () => {
    const [entries, recentEvents] = await Promise.all([
      listCatalogEntries(),
      listAuditEvents(12),
    ]);
    return { entries, recentEvents };
  });
}

export function loadAdminCatalogData(): Promise<
  AdminPageDataResult<CatalogEntry[]>
> {
  return loadAuthorized("catalog", () => listCatalogEntries());
}

export function loadAdminCatalogEntryData(
  entryId: string,
): Promise<AdminPageDataResult<CatalogEntryDetail | null>> {
  return loadAuthorized("catalog-entry", () =>
    getCatalogEntryDetail(entryId),
  );
}

export function loadAdminAuditLogData(): Promise<
  AdminPageDataResult<AdminAuditEvent[]>
> {
  return loadAuthorized("audit-log", () => listAuditEvents(250));
}
