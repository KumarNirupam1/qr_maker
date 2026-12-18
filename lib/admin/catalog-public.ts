import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import type { QueryResultRow } from "pg";

import { getDatabasePool } from "@/lib/db";
import {
  validateVersionSnapshot,
  type CatalogStatus,
  type CatalogVersionSnapshot,
} from "@/lib/admin/catalog-schema";
import type { PublicManagedCatalogRow } from "@/lib/admin/catalog-public-merge";

interface PublicCatalogRow extends QueryResultRow {
  id: string;
  status: string;
  sort_order: number;
  snapshot: unknown;
}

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

/**
 * Cached public catalog read. On a database outage the caller falls back to
 * the static built-in catalog so QR creation remains unaffected.
 */
export async function getPublicCatalogRows(): Promise<PublicManagedCatalogRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  try {
    const pool = getDatabasePool();
    const result = await pool.query<PublicCatalogRow>(
      `SELECT e.id, e.status, e.sort_order, v.snapshot
       FROM catalog_entry e
       LEFT JOIN catalog_version v ON v.id = e.published_version_id
       WHERE e.kind IN ('template', 'preset', 'print_kit')
       ORDER BY e.sort_order ASC, e.created_at ASC`,
    );

    const rows: PublicManagedCatalogRow[] = [];
    for (const row of result.rows) {
      let snapshot: CatalogVersionSnapshot | null = null;
      if (row.snapshot) {
        const parsed = validateVersionSnapshot(row.snapshot);
        if (parsed.ok) {
          snapshot = parsed.value;
        }
      }
      rows.push({
        entryId: row.id,
        status: row.status as CatalogStatus,
        sortOrder: Number(row.sort_order),
        snapshot,
      });
    }
    return rows;
  } catch (error) {
    console.error(
      "Public catalog database read failed; using built-in catalog.",
      { code: errorCode(error) },
    );
    return [];
  }
}
