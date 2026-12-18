import "server-only";

import crypto from "node:crypto";

import type { PoolClient, QueryResultRow } from "pg";

import { getDatabasePool } from "@/lib/db";
import { sanitizeAuditMetadata } from "@/lib/admin/audit";
import type { AdminActor } from "@/lib/admin/auth";
import {
  buildVersionSnapshot,
  isRecord,
  snapshotToCatalogInput,
  validateCatalogInput,
  validatePublishEvidence,
  validateVersionSnapshot,
  type CatalogDefinition,
  type CatalogInput,
  type CatalogKind,
  type CatalogStatus,
  type CatalogVersionSnapshot,
  type PublishEvidence,
} from "@/lib/admin/catalog-schema";

export class CatalogValidationError extends Error {
  readonly errors: string[];

  constructor(errors: string[]) {
    super(errors[0] ?? "Catalog validation failed.");
    this.name = "CatalogValidationError";
    this.errors = errors;
  }
}

export class CatalogNotFoundError extends Error {
  constructor() {
    super("Catalog entry was not found.");
    this.name = "CatalogNotFoundError";
  }
}

export class CatalogConflictError extends Error {
  constructor(message = "A catalog entry with that slug already exists.") {
    super(message);
    this.name = "CatalogConflictError";
  }
}

export interface CatalogEntry {
  id: string;
  kind: CatalogKind;
  slug: string;
  title: string;
  description: string;
  category: string;
  status: CatalogStatus;
  sortOrder: number;
  schemaVersion: number;
  definition: CatalogDefinition;
  publishedVersionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogVersion {
  id: string;
  catalogEntryId: string;
  version: number;
  snapshot: CatalogVersionSnapshot;
  scanEvidence: PublishEvidence;
  actorUserId: string;
  actorEmail: string;
  createdAt: string;
}

export interface CatalogEntryDetail {
  entry: CatalogEntry;
  versions: CatalogVersion[];
}

export interface AdminAuditEvent {
  id: string;
  actorUserId: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface SaveCatalogResult {
  entryId: string;
  status: CatalogStatus;
}

export interface PublishCatalogResult extends SaveCatalogResult {
  versionId: string;
  version: number;
}

interface CatalogEntryRow extends QueryResultRow {
  id: string;
  kind: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  status: string;
  sort_order: number;
  schema_version: number;
  definition: unknown;
  published_version_id: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface CatalogVersionRow extends QueryResultRow {
  id: string;
  catalog_entry_id: string;
  version: number;
  snapshot: unknown;
  scan_evidence: unknown;
  actor_user_id: string;
  actor_email: string;
  created_at: Date | string;
}

interface AuditRow extends QueryResultRow {
  id: string | number;
  actor_user_id: string;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: unknown;
  created_at: Date | string;
}

function toIsoDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function assertCatalogRows<T>(result: { ok: true; value: T } | { ok: false; errors: string[] }): T {
  if (!result.ok) {
    throw new CatalogValidationError(result.errors);
  }
  return result.value;
}

function rowToEntry(row: CatalogEntryRow): CatalogEntry {
  const parsed = assertCatalogRows(
    validateCatalogInput({
      kind: row.kind,
      slug: row.slug,
      title: row.title,
      description: row.description,
      category: row.category,
      sortOrder: row.sort_order,
      definition: row.definition,
    }),
  );

  const status = row.status as CatalogStatus;
  return {
    id: row.id,
    kind: parsed.kind,
    slug: parsed.slug,
    title: parsed.title,
    description: parsed.description,
    category: parsed.category,
    status,
    sortOrder: parsed.sortOrder,
    schemaVersion: Number(row.schema_version),
    definition: parsed.definition,
    publishedVersionId: row.published_version_id,
    createdAt: toIsoDate(row.created_at),
    updatedAt: toIsoDate(row.updated_at),
  };
}

function rowToVersion(row: CatalogVersionRow): CatalogVersion {
  const snapshot = assertCatalogRows(validateVersionSnapshot(row.snapshot));
  const evidenceResult = validatePublishEvidence(
    row.scan_evidence,
    snapshot.definition,
    null,
  );
  const evidence = assertCatalogRows(evidenceResult);

  return {
    id: row.id,
    catalogEntryId: row.catalog_entry_id,
    version: Number(row.version),
    snapshot,
    scanEvidence: evidence,
    actorUserId: row.actor_user_id,
    actorEmail: row.actor_email,
    createdAt: toIsoDate(row.created_at),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return isRecord(error) && error.code === "23505";
}

function rethrowDatabaseError(error: unknown): never {
  if (isUniqueViolation(error)) {
    throw new CatalogConflictError();
  }
  throw error;
}

async function insertAuditEvent(
  client: PoolClient,
  actor: AdminActor,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown>,
): Promise<void> {
  await client.query(
    `INSERT INTO admin_audit_event
      (actor_user_id, actor_email, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [
      actor.userId,
      actor.email,
      action,
      entityType,
      entityId,
      JSON.stringify(sanitizeAuditMetadata(metadata)),
    ],
  );
}

function entrySelectColumns(alias = "catalog_entry"): string {
  return `${alias}.id, ${alias}.kind, ${alias}.slug, ${alias}.title, ${alias}.description,
    ${alias}.category, ${alias}.status, ${alias}.sort_order, ${alias}.schema_version,
    ${alias}.definition, ${alias}.published_version_id, ${alias}.created_at, ${alias}.updated_at`;
}

function snapshotMetadata(entry: CatalogInput, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    slug: entry.slug,
    title: entry.title,
    kind: entry.kind,
    ...extra,
  };
}

export async function listCatalogEntries(): Promise<CatalogEntry[]> {
  const pool = getDatabasePool();
  const result = await pool.query<CatalogEntryRow>(
    `SELECT ${entrySelectColumns()}
     FROM catalog_entry
     ORDER BY sort_order ASC, title ASC`,
  );
  return result.rows.map(rowToEntry);
}

export async function getCatalogEntryDetail(
  entryId: string,
): Promise<CatalogEntryDetail | null> {
  const pool = getDatabasePool();
  const entryResult = await pool.query<CatalogEntryRow>(
    `SELECT ${entrySelectColumns()}
     FROM catalog_entry
     WHERE id = $1`,
    [entryId],
  );
  if (!entryResult.rows[0]) {
    return null;
  }

  const versionsResult = await pool.query<CatalogVersionRow>(
    `SELECT id, catalog_entry_id, version, snapshot, scan_evidence,
            actor_user_id, actor_email, created_at
     FROM catalog_version
     WHERE catalog_entry_id = $1
     ORDER BY version DESC`,
    [entryId],
  );

  return {
    entry: rowToEntry(entryResult.rows[0]),
    versions: versionsResult.rows.map(rowToVersion),
  };
}

export async function listAuditEvents(limit = 100): Promise<AdminAuditEvent[]> {
  const safeLimit = Math.min(250, Math.max(1, Math.trunc(limit)));
  const pool = getDatabasePool();
  const result = await pool.query<AuditRow>(
    `SELECT id, actor_user_id, actor_email, action, entity_type, entity_id,
            metadata, created_at
     FROM admin_audit_event
     ORDER BY created_at DESC, id DESC
     LIMIT $1`,
    [safeLimit],
  );

  return result.rows.map((row) => ({
    id: String(row.id),
    actorUserId: row.actor_user_id,
    actorEmail: row.actor_email,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    metadata: isRecord(row.metadata) ? sanitizeAuditMetadata(row.metadata) : {},
    createdAt: toIsoDate(row.created_at),
  }));
}

export async function saveCatalogDraft(
  actor: AdminActor,
  entryId: string | null,
  input: unknown,
): Promise<SaveCatalogResult> {
  const parsed = validateCatalogInput(input);
  if (!parsed.ok) {
    throw new CatalogValidationError(parsed.errors);
  }
  const entry = parsed.value;
  const pool = getDatabasePool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    let id = entryId;
    let status: CatalogStatus = "draft";

    if (id) {
      const existing = await client.query<{
        id: string;
        status: CatalogStatus;
      }>(
        `SELECT id, status FROM catalog_entry WHERE id = $1 FOR UPDATE`,
        [id],
      );
      if (!existing.rows[0]) {
        throw new CatalogNotFoundError();
      }
      const previousStatus = existing.rows[0].status;
      status = previousStatus === "archived" ? "draft" : previousStatus;
      await client.query(
        `UPDATE catalog_entry
         SET kind = $2, slug = $3, title = $4, description = $5,
             category = $6, sort_order = $7, schema_version = $8,
             definition = $9::jsonb, status = $10, updated_at = now()
         WHERE id = $1`,
        [
          id,
          entry.kind,
          entry.slug,
          entry.title,
          entry.description,
          entry.category,
          entry.sortOrder,
          entry.definition.schemaVersion,
          JSON.stringify(entry.definition),
          status,
        ],
      );
      await insertAuditEvent(
        client,
        actor,
        "catalog.draft_saved",
        "catalog_entry",
        id,
        snapshotMetadata(entry, {
          previousStatus,
          publishedSnapshotUnchanged: previousStatus === "published",
        }),
      );
    } else {
      id = crypto.randomUUID();
      await client.query(
        `INSERT INTO catalog_entry
          (id, kind, slug, title, description, category, status, sort_order,
           schema_version, definition, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'draft', $7, $8, $9::jsonb, now(), now())`,
        [
          id,
          entry.kind,
          entry.slug,
          entry.title,
          entry.description,
          entry.category,
          entry.sortOrder,
          entry.definition.schemaVersion,
          JSON.stringify(entry.definition),
        ],
      );
      await insertAuditEvent(
        client,
        actor,
        "catalog.draft_created",
        "catalog_entry",
        id,
        snapshotMetadata(entry),
      );
    }

    await client.query("COMMIT");
    return { entryId: id, status };
  } catch (error) {
    await client.query("ROLLBACK");
    rethrowDatabaseError(error);
  } finally {
    client.release();
  }
}

export async function publishCatalogEntry(
  actor: AdminActor,
  entryId: string | null,
  input: unknown,
  evidenceInput: unknown,
): Promise<PublishCatalogResult> {
  const parsed = validateCatalogInput(input);
  if (!parsed.ok) {
    throw new CatalogValidationError(parsed.errors);
  }
  const entry = parsed.value;
  const evidenceResult = validatePublishEvidence(evidenceInput, entry.definition);
  if (!evidenceResult.ok) {
    throw new CatalogValidationError(evidenceResult.errors);
  }
  const evidence = evidenceResult.value;

  const pool = getDatabasePool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    let id = entryId;
    let existingStatus: CatalogStatus | null = null;

    if (id) {
      const existing = await client.query<{ id: string; status: CatalogStatus }>(
        `SELECT id, status FROM catalog_entry WHERE id = $1 FOR UPDATE`,
        [id],
      );
      if (!existing.rows[0]) {
        throw new CatalogNotFoundError();
      }
      existingStatus = existing.rows[0].status;
      await client.query(
        `UPDATE catalog_entry
         SET kind = $2, slug = $3, title = $4, description = $5,
             category = $6, sort_order = $7, schema_version = $8,
             definition = $9::jsonb, updated_at = now()
         WHERE id = $1`,
        [
          id,
          entry.kind,
          entry.slug,
          entry.title,
          entry.description,
          entry.category,
          entry.sortOrder,
          entry.definition.schemaVersion,
          JSON.stringify(entry.definition),
        ],
      );
    } else {
      id = crypto.randomUUID();
      await client.query(
        `INSERT INTO catalog_entry
          (id, kind, slug, title, description, category, status, sort_order,
           schema_version, definition, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'draft', $7, $8, $9::jsonb, now(), now())`,
        [
          id,
          entry.kind,
          entry.slug,
          entry.title,
          entry.description,
          entry.category,
          entry.sortOrder,
          entry.definition.schemaVersion,
          JSON.stringify(entry.definition),
        ],
      );
    }

    const versionResult = await client.query<{ next_version: number }>(
      `SELECT COALESCE(MAX(version), 0)::int + 1 AS next_version
       FROM catalog_version
       WHERE catalog_entry_id = $1`,
      [id],
    );
    const version = Number(versionResult.rows[0]?.next_version ?? 1);
    const versionId = crypto.randomUUID();
    const snapshot = buildVersionSnapshot(entry);

    await client.query(
      `INSERT INTO catalog_version
        (id, catalog_entry_id, version, snapshot, scan_evidence,
         actor_user_id, actor_email, created_at)
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7, now())`,
      [
        versionId,
        id,
        version,
        JSON.stringify(snapshot),
        JSON.stringify(evidence),
        actor.userId,
        actor.email,
      ],
    );
    await client.query(
      `UPDATE catalog_entry
       SET status = 'published', published_version_id = $2, updated_at = now()
       WHERE id = $1`,
      [id, versionId],
    );
    await insertAuditEvent(
      client,
      actor,
      "catalog.published",
      "catalog_entry",
      id,
      snapshotMetadata(entry, {
        version,
        contrastRatio: evidence.contrastRatio,
        previousStatus: existingStatus,
      }),
    );

    await client.query("COMMIT");
    return { entryId: id, status: "published", versionId, version };
  } catch (error) {
    await client.query("ROLLBACK");
    rethrowDatabaseError(error);
  } finally {
    client.release();
  }
}

export async function archiveCatalogEntry(
  actor: AdminActor,
  entryId: string,
): Promise<SaveCatalogResult> {
  const pool = getDatabasePool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const existing = await client.query<{
      id: string;
      status: CatalogStatus;
      slug: string;
      title: string;
      kind: string;
    }>(
      `SELECT id, status, slug, title, kind
       FROM catalog_entry
       WHERE id = $1
       FOR UPDATE`,
      [entryId],
    );
    const row = existing.rows[0];
    if (!row) {
      throw new CatalogNotFoundError();
    }
    if (row.status !== "archived") {
      await client.query(
        `UPDATE catalog_entry
         SET status = 'archived', updated_at = now()
         WHERE id = $1`,
        [entryId],
      );
      await insertAuditEvent(
        client,
        actor,
        "catalog.archived",
        "catalog_entry",
        entryId,
        {
          slug: row.slug,
          title: row.title,
          kind: row.kind,
          previousStatus: row.status,
        },
      );
    }
    await client.query("COMMIT");
    return { entryId, status: "archived" };
  } catch (error) {
    await client.query("ROLLBACK");
    if (!(error instanceof CatalogNotFoundError)) {
      rethrowDatabaseError(error);
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function rollbackCatalogEntry(
  actor: AdminActor,
  entryId: string,
  targetVersionId: string,
): Promise<PublishCatalogResult> {
  const pool = getDatabasePool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const existing = await client.query<{
      id: string;
      status: CatalogStatus;
    }>(
      `SELECT id, status
       FROM catalog_entry
       WHERE id = $1
       FOR UPDATE`,
      [entryId],
    );
    if (!existing.rows[0]) {
      throw new CatalogNotFoundError();
    }

    const targetResult = await client.query<CatalogVersionRow>(
      `SELECT id, catalog_entry_id, version, snapshot, scan_evidence,
              actor_user_id, actor_email, created_at
       FROM catalog_version
       WHERE id = $1 AND catalog_entry_id = $2`,
      [targetVersionId, entryId],
    );
    if (!targetResult.rows[0]) {
      throw new CatalogNotFoundError();
    }
    const targetVersion = rowToVersion(targetResult.rows[0]);
    const restoredInput = snapshotToCatalogInput(targetVersion.snapshot);
    const parsedRestored = validateCatalogInput(restoredInput);
    if (!parsedRestored.ok) {
      throw new CatalogValidationError(parsedRestored.errors);
    }
    const restored = parsedRestored.value;

    const evidenceResult = validatePublishEvidence(
      targetVersion.scanEvidence,
      restored.definition,
      null,
    );
    if (!evidenceResult.ok) {
      throw new CatalogValidationError(evidenceResult.errors);
    }

    const nextVersionResult = await client.query<{ next_version: number }>(
      `SELECT COALESCE(MAX(version), 0)::int + 1 AS next_version
       FROM catalog_version
       WHERE catalog_entry_id = $1`,
      [entryId],
    );
    const nextVersion = Number(nextVersionResult.rows[0]?.next_version ?? 1);
    const newVersionId = crypto.randomUUID();
    const snapshot = buildVersionSnapshot(restored);

    await client.query(
      `INSERT INTO catalog_version
        (id, catalog_entry_id, version, snapshot, scan_evidence,
         actor_user_id, actor_email, created_at)
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7, now())`,
      [
        newVersionId,
        entryId,
        nextVersion,
        JSON.stringify(snapshot),
        JSON.stringify(evidenceResult.value),
        actor.userId,
        actor.email,
      ],
    );
    await client.query(
      `UPDATE catalog_entry
       SET kind = $2, slug = $3, title = $4, description = $5,
           category = $6, sort_order = $7, schema_version = $8,
           definition = $9::jsonb, status = 'published',
           published_version_id = $10, updated_at = now()
       WHERE id = $1`,
      [
        entryId,
        restored.kind,
        restored.slug,
        restored.title,
        restored.description,
        restored.category,
        restored.sortOrder,
        restored.definition.schemaVersion,
        JSON.stringify(restored.definition),
        newVersionId,
      ],
    );
    await insertAuditEvent(
      client,
      actor,
      "catalog.rolled_back",
      "catalog_entry",
      entryId,
      snapshotMetadata(restored, {
        restoredFromVersion: targetVersion.version,
        version: nextVersion,
        previousStatus: existing.rows[0].status,
      }),
    );

    await client.query("COMMIT");
    return {
      entryId,
      status: "published",
      versionId: newVersionId,
      version: nextVersion,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    if (error instanceof CatalogValidationError || error instanceof CatalogNotFoundError) {
      throw error;
    }
    rethrowDatabaseError(error);
  } finally {
    client.release();
  }
}
