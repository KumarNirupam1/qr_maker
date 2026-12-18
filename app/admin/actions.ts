"use server";

import { revalidatePath, updateTag } from "next/cache";

import { CATALOG_USE_CASES } from "@/lib/catalog";
import { AdminAuthError, requireOwnerAction } from "@/lib/admin/auth";
import {
  archiveCatalogEntry,
  CatalogConflictError,
  CatalogNotFoundError,
  CatalogValidationError,
  publishCatalogEntry,
  rollbackCatalogEntry,
  saveCatalogDraft,
  type SaveCatalogResult,
  type PublishCatalogResult,
} from "@/lib/admin/catalog-service";
import type { CatalogStatus } from "@/lib/admin/catalog-schema";

export type CatalogActionResult =
  | {
      ok: true;
      entryId: string;
      status: CatalogStatus;
      version?: number;
    }
  | {
      ok: false;
      error: string;
      errors?: string[];
    };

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

function handleActionError(action: string, error: unknown): CatalogActionResult {
  if (error instanceof AdminAuthError) {
    return { ok: false, error: "Your admin session has expired. Sign in again." };
  }
  if (error instanceof CatalogValidationError) {
    return {
      ok: false,
      error: error.errors[0] ?? "Check the catalog fields and try again.",
      errors: error.errors,
    };
  }
  if (error instanceof CatalogConflictError) {
    return { ok: false, error: error.message };
  }
  if (error instanceof CatalogNotFoundError) {
    return { ok: false, error: "That catalog entry or version no longer exists." };
  }
  console.error("Admin catalog action failed.", { action, code: errorCode(error) });
  return {
    ok: false,
    error: "The catalog change could not be saved. Please try again.",
  };
}

function revalidateCatalog() {
  updateTag("catalog");
  revalidatePath("/");
  revalidatePath("/create");
  revalidatePath("/gallery");
  for (const useCase of CATALOG_USE_CASES) {
    revalidatePath(useCase.path);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/catalog");
  revalidatePath("/admin/audit-log");
}

function toActionResult(
  result: SaveCatalogResult | PublishCatalogResult,
): CatalogActionResult {
  return {
    ok: true,
    entryId: result.entryId,
    status: result.status,
    ...("version" in result ? { version: result.version } : {}),
  };
}

export async function saveCatalogDraftAction(
  entryId: string | null,
  input: unknown,
): Promise<CatalogActionResult> {
  try {
    const actor = await requireOwnerAction();
    const result = await saveCatalogDraft(actor, entryId, input);
    revalidateCatalog();
    return toActionResult(result);
  } catch (error) {
    return handleActionError("saveCatalogDraftAction", error);
  }
}

export async function publishCatalogEntryAction(
  entryId: string | null,
  input: unknown,
  evidence: unknown,
): Promise<CatalogActionResult> {
  try {
    const actor = await requireOwnerAction();
    const result = await publishCatalogEntry(actor, entryId, input, evidence);
    revalidateCatalog();
    return toActionResult(result);
  } catch (error) {
    return handleActionError("publishCatalogEntryAction", error);
  }
}

export async function archiveCatalogEntryAction(
  entryId: string,
): Promise<CatalogActionResult> {
  try {
    const actor = await requireOwnerAction();
    const result = await archiveCatalogEntry(actor, entryId);
    revalidateCatalog();
    return toActionResult(result);
  } catch (error) {
    return handleActionError("archiveCatalogEntryAction", error);
  }
}

export async function rollbackCatalogEntryAction(
  entryId: string,
  versionId: string,
): Promise<CatalogActionResult> {
  try {
    const actor = await requireOwnerAction();
    const result = await rollbackCatalogEntry(actor, entryId, versionId);
    revalidateCatalog();
    return toActionResult(result);
  } catch (error) {
    return handleActionError("rollbackCatalogEntryAction", error);
  }
}
