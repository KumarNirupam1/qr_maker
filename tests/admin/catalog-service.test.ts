import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AdminActor } from "@/lib/admin/auth";
import type { CatalogDefinition, CatalogInput } from "@/lib/admin/catalog-schema";
import {
  buildPublishEvidence,
  buildVersionSnapshot,
  getDefaultVisualForPreset,
  REQUIRED_SCAN_TESTS,
} from "@/lib/admin/catalog-schema";
import type { ScanResult } from "@/types";

const dbMock = vi.hoisted(() => ({
  pool: null as unknown,
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({
  getDatabasePool: () => dbMock.pool,
}));

import {
  archiveCatalogEntry,
  CatalogConflictError,
  CatalogNotFoundError,
  CatalogValidationError,
  publishCatalogEntry,
  rollbackCatalogEntry,
  saveCatalogDraft,
} from "@/lib/admin/catalog-service";

const OWNER: AdminActor = {
  userId: "owner-user-1",
  email: "owner@qrstudio.local",
  name: "QR Studio Owner",
};

interface QueryResult {
  rows: Record<string, unknown>[];
  rowCount: number;
}

interface QueryCall {
  sql: string;
  params: unknown[];
}

type QueryHandler = (call: QueryCall) => QueryResult | Promise<QueryResult>;

const EMPTY: QueryResult = { rows: [], rowCount: 0 };

function createDatabase(handler: QueryHandler = () => EMPTY) {
  const calls: QueryCall[] = [];
  const release = vi.fn();
  const client = {
    query: async (sql: string, params: unknown[] = []) => {
      const call: QueryCall = {
        sql: sql.replace(/\s+/g, " ").trim(),
        params,
      };
      calls.push(call);
      return handler(call);
    },
    release,
  };
  const connect = vi.fn(async () => client);
  dbMock.pool = { connect };
  return { calls, client, connect, release };
}

function expectBeganAndCommitted(calls: QueryCall[]) {
  expect(calls[0]?.sql).toBe("BEGIN");
  expect(calls.at(-1)?.sql).toBe("COMMIT");
  expect(calls.some((call) => call.sql === "ROLLBACK")).toBe(false);
}

function expectRolledBack(calls: QueryCall[]) {
  expect(calls.some((call) => call.sql === "ROLLBACK")).toBe(true);
  expect(calls.some((call) => call.sql === "COMMIT")).toBe(false);
}

function auditCall(calls: QueryCall[]): QueryCall {
  const call = calls.find((candidate) =>
    candidate.sql.startsWith("INSERT INTO admin_audit_event"),
  );
  if (!call) {
    throw new Error("Expected an audit insert.");
  }
  return call;
}

function auditMetadata(call: QueryCall): Record<string, unknown> {
  const raw = call.params[5];
  if (typeof raw !== "string") {
    throw new Error("Expected serialized audit metadata.");
  }
  return JSON.parse(raw) as Record<string, unknown>;
}

function validDefinition(): CatalogDefinition {
  return {
    schemaVersion: 1,
    builtInTemplateId: "restaurant-menu-tent",
    useCase: "restaurant-menu",
    badge: "Test kit",
    priority: true,
    note: "Demo sample note for an admin service unit test.",
    basePresetId: "paper-ink",
    payloadType: "url",
    samplePayload: "https://example.com/menu",
    frame: { kind: "table-tent", label: "Scan for menu" },
    requiresLogo: false,
    previewSize: 560,
    visual: {
      ...getDefaultVisualForPreset("paper-ink"),
      fill: { kind: "solid", colors: ["#141414"] },
      background: { kind: "solid", colors: ["#f4efe6"] },
    },
  };
}

function validInput(): CatalogInput {
  return {
    kind: "template",
    slug: "custom-menu-tent",
    title: "Custom Menu Tent",
    description: "A high-contrast table tent used to test admin transactions.",
    category: "Restaurant menu",
    sortOrder: 20,
    definition: validDefinition(),
  };
}

function validScan(): ScanResult {
  return {
    status: "passed",
    tests: REQUIRED_SCAN_TESTS.map((name) => ({ name, ok: true })),
    contrastRatio: 8.25,
    notes: [],
  };
}

function validEvidence(samplePayload = "https://example.com/menu") {
  return buildPublishEvidence(validScan(), samplePayload);
}

function throwDuplicateKey(): never {
  throw Object.assign(new Error("duplicate key value"), { code: "23505" });
}

function versionRow() {
  const input = validInput();
  return {
    id: "version-2",
    catalog_entry_id: "entry-1",
    version: 2,
    snapshot: buildVersionSnapshot(input),
    scan_evidence: validEvidence(input.definition.samplePayload),
    actor_user_id: OWNER.userId,
    actor_email: OWNER.email,
    created_at: new Date("2026-12-17T09:00:00.000Z"),
  };
}

beforeEach(() => {
  dbMock.pool = null;
});

describe("saveCatalogDraft", () => {
  it("creates a draft entry and audit event inside one transaction", async () => {
    const database = createDatabase();
    const result = await saveCatalogDraft(OWNER, null, validInput());

    expect(result.status).toBe("draft");
    expect(result.entryId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expectBeganAndCommitted(database.calls);
    expect(
      database.calls.some((call) => call.sql.startsWith("INSERT INTO catalog_entry")),
    ).toBe(true);
    const audit = auditCall(database.calls);
    expect(audit.params.slice(0, 5)).toEqual([
      OWNER.userId,
      OWNER.email,
      "catalog.draft_created",
      "catalog_entry",
      result.entryId,
    ]);
    expect(auditMetadata(audit)).toEqual({
      slug: "custom-menu-tent",
      title: "Custom Menu Tent",
      kind: "template",
    });
    expect(database.connect).toHaveBeenCalledTimes(1);
    expect(database.release).toHaveBeenCalledTimes(1);
  });

  it("keeps a published entry published while saving working draft fields", async () => {
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status FROM catalog_entry")) {
        return { rows: [{ id: "entry-1", status: "published" }], rowCount: 1 };
      }
      return EMPTY;
    });

    const result = await saveCatalogDraft(OWNER, "entry-1", validInput());

    expect(result).toEqual({ entryId: "entry-1", status: "published" });
    expectBeganAndCommitted(database.calls);
    expect(
      database.calls.some((call) => call.sql.startsWith("UPDATE catalog_entry")),
    ).toBe(true);
    expect(
      database.calls.some((call) => call.sql.startsWith("INSERT INTO catalog_entry")),
    ).toBe(false);
    const audit = auditCall(database.calls);
    expect(audit.params[2]).toBe("catalog.draft_saved");
    expect(auditMetadata(audit)).toMatchObject({
      slug: "custom-menu-tent",
      previousStatus: "published",
      publishedSnapshotUnchanged: true,
    });
  });

  it("turns an archived entry back into a draft when saving it", async () => {
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status FROM catalog_entry")) {
        return { rows: [{ id: "entry-1", status: "archived" }], rowCount: 1 };
      }
      return EMPTY;
    });

    await expect(saveCatalogDraft(OWNER, "entry-1", validInput())).resolves.toEqual({
      entryId: "entry-1",
      status: "draft",
    });
    expectBeganAndCommitted(database.calls);
  });

  it("maps unique violations to CatalogConflictError and rolls back", async () => {
    const database = createDatabase(({ sql }) => {
      if (sql.startsWith("INSERT INTO catalog_entry")) {
        throwDuplicateKey();
      }
      return EMPTY;
    });

    await expect(saveCatalogDraft(OWNER, null, validInput())).rejects.toBeInstanceOf(
      CatalogConflictError,
    );
    expectRolledBack(database.calls);
    expect(database.release).toHaveBeenCalledTimes(1);
  });

  it("rolls back and reports missing entries", async () => {
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status FROM catalog_entry")) {
        return EMPTY;
      }
      return EMPTY;
    });

    await expect(
      saveCatalogDraft(OWNER, "missing-entry", validInput()),
    ).rejects.toBeInstanceOf(CatalogNotFoundError);
    expectRolledBack(database.calls);
    expect(database.release).toHaveBeenCalledTimes(1);
  });

  it("validates input before opening a database connection", async () => {
    const database = createDatabase();
    await expect(
      saveCatalogDraft(OWNER, null, { ...validInput(), slug: "Bad Slug!" }),
    ).rejects.toBeInstanceOf(CatalogValidationError);
    expect(database.connect).not.toHaveBeenCalled();
  });
});

describe("publishCatalogEntry", () => {
  it("publishes a new entry with immutable snapshot, evidence, and audit metadata", async () => {
    const input = validInput();
    const evidence = validEvidence(input.definition.samplePayload);
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT COALESCE(MAX(version)")) {
        return { rows: [{ next_version: 1 }], rowCount: 1 };
      }
      return EMPTY;
    });

    const result = await publishCatalogEntry(OWNER, null, input, evidence);

    expect(result).toMatchObject({
      status: "published",
      version: 1,
    });
    expect(result.entryId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(result.versionId).toMatch(/^[0-9a-f-]{36}$/i);
    expectBeganAndCommitted(database.calls);

    const versionInsert = database.calls.find((call) =>
      call.sql.startsWith("INSERT INTO catalog_version"),
    );
    expect(versionInsert).toBeDefined();
    expect(versionInsert?.params.slice(0, 3)).toEqual([
      result.versionId,
      result.entryId,
      1,
    ]);
    expect(JSON.parse(String(versionInsert?.params[3]))).toEqual(
      buildVersionSnapshot(input),
    );
    expect(JSON.parse(String(versionInsert?.params[4]))).toEqual(evidence);
    expect(versionInsert?.params.slice(5, 7)).toEqual([OWNER.userId, OWNER.email]);

    const publishUpdate = database.calls.find((call) =>
      call.sql.includes("SET status = 'published'"),
    );
    expect(publishUpdate?.params).toEqual([result.entryId, result.versionId]);

    const audit = auditCall(database.calls);
    expect(audit.params.slice(0, 5)).toEqual([
      OWNER.userId,
      OWNER.email,
      "catalog.published",
      "catalog_entry",
      result.entryId,
    ]);
    expect(auditMetadata(audit)).toEqual({
      slug: input.slug,
      title: input.title,
      kind: input.kind,
      version: 1,
      contrastRatio: evidence.contrastRatio,
      previousStatus: null,
    });
  });

  it("creates the next immutable version for an existing published entry", async () => {
    const input = validInput();
    const evidence = validEvidence(input.definition.samplePayload);
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status FROM catalog_entry")) {
        return { rows: [{ id: "entry-1", status: "published" }], rowCount: 1 };
      }
      if (sql.includes("SELECT COALESCE(MAX(version)")) {
        return { rows: [{ next_version: 3 }], rowCount: 1 };
      }
      return EMPTY;
    });

    const result = await publishCatalogEntry(OWNER, "entry-1", input, evidence);

    expect(result).toMatchObject({
      entryId: "entry-1",
      version: 3,
      status: "published",
    });
    expectBeganAndCommitted(database.calls);
    expect(
      database.calls.some((call) => call.sql.startsWith("INSERT INTO catalog_entry")),
    ).toBe(false);
    expect(auditMetadata(auditCall(database.calls))).toMatchObject({
      version: 3,
      previousStatus: "published",
    });
  });

  it("blocks failed ScanCheck evidence before connecting to Postgres", async () => {
    const database = createDatabase();
    const input = validInput();
    const failed = buildPublishEvidence(
      { ...validScan(), status: "failed" },
      input.definition.samplePayload,
    );

    await expect(
      publishCatalogEntry(OWNER, null, input, failed),
    ).rejects.toBeInstanceOf(CatalogValidationError);
    expect(database.connect).not.toHaveBeenCalled();
  });

  it("blocks missing required tests and stale ScanCheck evidence", async () => {
    const database = createDatabase();
    const input = validInput();
    const missingTest = validEvidence(input.definition.samplePayload);
    missingTest.tests = missingTest.tests.filter(
      (test) => test.name !== "50% scale decode",
    );

    await expect(
      publishCatalogEntry(OWNER, null, input, missingTest),
    ).rejects.toBeInstanceOf(CatalogValidationError);

    const stale = validEvidence(input.definition.samplePayload);
    stale.checkedAt = "2020-01-01T00:00:00.000Z";
    await expect(
      publishCatalogEntry(OWNER, null, input, stale),
    ).rejects.toBeInstanceOf(CatalogValidationError);
    expect(database.connect).not.toHaveBeenCalled();
  });

  it("reports missing entries and rolls back when publishing an update", async () => {
    const input = validInput();
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status FROM catalog_entry")) {
        return EMPTY;
      }
      return EMPTY;
    });

    await expect(
      publishCatalogEntry(
        OWNER,
        "missing-entry",
        input,
        validEvidence(input.definition.samplePayload),
      ),
    ).rejects.toBeInstanceOf(CatalogNotFoundError);
    expectRolledBack(database.calls);
    expect(database.release).toHaveBeenCalledTimes(1);
  });
});

describe("archiveCatalogEntry", () => {
  it("archives a published entry and records the previous status", async () => {
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status, slug, title, kind")) {
        return {
          rows: [
            {
              id: "entry-1",
              status: "published",
              slug: "custom-menu-tent",
              title: "Custom Menu Tent",
              kind: "template",
            },
          ],
          rowCount: 1,
        };
      }
      return EMPTY;
    });

    const result = await archiveCatalogEntry(OWNER, "entry-1");

    expect(result).toEqual({ entryId: "entry-1", status: "archived" });
    expectBeganAndCommitted(database.calls);
    expect(
      database.calls.some((call) =>
        call.sql.includes("SET status = 'archived'"),
      ),
    ).toBe(true);
    const audit = auditCall(database.calls);
    expect(audit.params[2]).toBe("catalog.archived");
    expect(auditMetadata(audit)).toEqual({
      slug: "custom-menu-tent",
      title: "Custom Menu Tent",
      kind: "template",
      previousStatus: "published",
    });
  });

  it("is idempotent for an already archived entry", async () => {
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status, slug, title, kind")) {
        return {
          rows: [
            {
              id: "entry-1",
              status: "archived",
              slug: "custom-menu-tent",
              title: "Custom Menu Tent",
              kind: "template",
            },
          ],
          rowCount: 1,
        };
      }
      return EMPTY;
    });

    await expect(archiveCatalogEntry(OWNER, "entry-1")).resolves.toEqual({
      entryId: "entry-1",
      status: "archived",
    });
    expectBeganAndCommitted(database.calls);
    expect(
      database.calls.some((call) => call.sql.startsWith("UPDATE catalog_entry")),
    ).toBe(false);
    expect(
      database.calls.some((call) =>
        call.sql.startsWith("INSERT INTO admin_audit_event"),
      ),
    ).toBe(false);
  });

  it("rolls back and reports missing entries", async () => {
    const database = createDatabase();
    await expect(archiveCatalogEntry(OWNER, "missing")).rejects.toBeInstanceOf(
      CatalogNotFoundError,
    );
    expectRolledBack(database.calls);
  });
});

describe("rollbackCatalogEntry", () => {
  it("restores a previous version as a new published version", async () => {
    const target = versionRow();
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status FROM catalog_entry")) {
        return { rows: [{ id: "entry-1", status: "published" }], rowCount: 1 };
      }
      if (sql.includes("FROM catalog_version WHERE id = $1")) {
        return { rows: [target], rowCount: 1 };
      }
      if (sql.includes("SELECT COALESCE(MAX(version)")) {
        return { rows: [{ next_version: 4 }], rowCount: 1 };
      }
      return EMPTY;
    });

    const result = await rollbackCatalogEntry(OWNER, "entry-1", "version-2");

    expect(result).toMatchObject({
      entryId: "entry-1",
      status: "published",
      version: 4,
    });
    expect(result.versionId).toMatch(/^[0-9a-f-]{36}$/i);
    expectBeganAndCommitted(database.calls);

    const versionInsert = database.calls.find((call) =>
      call.sql.startsWith("INSERT INTO catalog_version"),
    );
    expect(versionInsert?.params.slice(0, 3)).toEqual([
      result.versionId,
      "entry-1",
      4,
    ]);
    expect(JSON.parse(String(versionInsert?.params[3]))).toEqual(
      target.snapshot,
    );

    const restoreUpdate = database.calls.find((call) =>
      call.sql.startsWith("UPDATE catalog_entry SET kind = $2"),
    );
    expect(restoreUpdate).toBeDefined();
    expect(restoreUpdate?.params.slice(0, 3)).toEqual([
      "entry-1",
      "template",
      "custom-menu-tent",
    ]);
    expect(restoreUpdate?.params[9]).toBe(result.versionId);

    const audit = auditCall(database.calls);
    expect(audit.params[2]).toBe("catalog.rolled_back");
    expect(auditMetadata(audit)).toEqual({
      slug: "custom-menu-tent",
      title: "Custom Menu Tent",
      kind: "template",
      restoredFromVersion: 2,
      version: 4,
      previousStatus: "published",
    });
  });

  it("rejects a missing version and rolls back", async () => {
    const database = createDatabase(({ sql }) => {
      if (sql.includes("SELECT id, status FROM catalog_entry")) {
        return { rows: [{ id: "entry-1", status: "published" }], rowCount: 1 };
      }
      return EMPTY;
    });

    await expect(
      rollbackCatalogEntry(OWNER, "entry-1", "missing-version"),
    ).rejects.toBeInstanceOf(CatalogNotFoundError);
    expectRolledBack(database.calls);
    expect(database.release).toHaveBeenCalledTimes(1);
  });
});
