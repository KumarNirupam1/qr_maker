import {
  CATALOG_TEMPLATES,
  getCatalogCardModels,
  requireUseCase,
  type CatalogCardModel,
  type UseCaseId,
} from "@/lib/catalog";
import { getFrameKindLabel } from "@/lib/frame-kinds";
import {
  buildCatalogSettings,
  CATALOG_KIND_LABELS,
  type CatalogDefinition,
  type CatalogStatus,
  type CatalogVersionSnapshot,
} from "@/lib/admin/catalog-schema";
import {
  DEFAULT_SETTINGS,
  STYLE_PRESETS,
  type StylePreset,
} from "@/lib/presets";
import type { PayloadType } from "@/types";
import { serializeSettingsToSearch } from "@/lib/url-state";

export interface PublicManagedCatalogRow {
  entryId: string;
  status: CatalogStatus;
  sortOrder: number;
  snapshot: CatalogVersionSnapshot | null;
}

const PAYLOAD_LABELS: Record<PayloadType, string> = {
  url: "URL",
  text: "Text",
  wifi: "Wi-Fi",
  upi: "UPI",
  email: "Email",
  phone: "Phone",
  vcard: "vCard",
};

const BUILT_IN_TEMPLATE_IDS = new Set(CATALOG_TEMPLATES.map((template) => template.id));
const LOCKED_PRESET_IDS = new Set([
  "violet-bloom",
  "mono-pop",
  "lagoon-blue",
  "rose-pop",
  "grove-green",
]);

function buildManagedCard(
  row: PublicManagedCatalogRow,
): CatalogCardModel | null {
  const snapshot = row.snapshot;
  const rawUseCase = snapshot?.definition.useCase ?? null;
  if (!snapshot || !rawUseCase) {
    return null;
  }
  if (snapshot.kind !== "template" && snapshot.kind !== "print_kit") {
    return null;
  }

  const definition = snapshot.definition;
  const useCase = requireUseCase(rawUseCase);
  const previewSettings = buildCatalogSettings(definition);
  const studioSettings = { ...previewSettings, size: 1024 };
  const badge =
    definition.badge ||
    (snapshot.kind === "template"
      ? CATALOG_KIND_LABELS.template
      : CATALOG_KIND_LABELS.print_kit);

  return {
    id: row.entryId,
    name: snapshot.title,
    useCase: rawUseCase,
    useCaseLabel: useCase.filterLabel,
    useCaseHref: useCase.path,
    description: snapshot.description,
    badge,
    priority: definition.priority,
    layoutLabel: getFrameKindLabel(definition.frame.kind),
    payloadLabel: PAYLOAD_LABELS[definition.payloadType],
    note: definition.note,
    href: `/create?${serializeSettingsToSearch(studioSettings)}`,
    previewSettings: { ...previewSettings, size: definition.previewSize },
    previewBackground:
      definition.visual.background.colors[0] ?? "#f4efe6",
    previewSize: definition.previewSize,
    requiresLogo: definition.requiresLogo,
  };
}

/**
 * Merges published admin catalog entries over the built-in catalog.
 * Drafts are never exposed. Archived managed entries hide their built-in mapping.
 */
export function buildPublicCatalogCards(
  rows: readonly PublicManagedCatalogRow[],
): CatalogCardModel[] {
  const staticCards = getCatalogCardModels();
  const hiddenBuiltIns = new Set<string>();
  const overrides = new Map<string, CatalogCardModel>();
  const extras: { card: CatalogCardModel; sortOrder: number; title: string }[] = [];
  const sortedRows = [...rows].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.entryId.localeCompare(b.entryId),
  );

  for (const row of sortedRows) {
    const snapshot = row.snapshot;
    if (!snapshot) {
      continue;
    }
    const builtInId = snapshot.definition.builtInTemplateId;

    if (row.status === "archived") {
      if (builtInId && BUILT_IN_TEMPLATE_IDS.has(builtInId)) {
        hiddenBuiltIns.add(builtInId);
      }
      continue;
    }
    if (row.status !== "published") {
      continue;
    }

    const card = buildManagedCard(row);
    if (!card) {
      continue;
    }

    if (builtInId && BUILT_IN_TEMPLATE_IDS.has(builtInId)) {
      overrides.set(builtInId, card);
    } else {
      extras.push({
        card,
        sortOrder: row.sortOrder,
        title: snapshot.title,
      });
    }
  }

  const merged: CatalogCardModel[] = [];
  for (const staticCard of staticCards) {
    const override = overrides.get(staticCard.id);
    if (override) {
      merged.push(override);
      continue;
    }
    if (hiddenBuiltIns.has(staticCard.id)) {
      continue;
    }
    merged.push(staticCard);
  }

  extras.sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
  for (const extra of extras) {
    merged.push(extra.card);
  }

  return merged;
}

export function findPublicDefinitionForUseCase(
  rows: readonly PublicManagedCatalogRow[],
  useCase: UseCaseId,
  builtInTemplateId: string,
): CatalogDefinition | null {
  const sortedRows = [...rows].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.entryId.localeCompare(b.entryId),
  );
  for (const row of sortedRows) {
    if (row.status !== "published" || !row.snapshot) {
      continue;
    }
    const definition = row.snapshot.definition;
    if (
      definition.useCase === useCase &&
      definition.builtInTemplateId === builtInTemplateId
    ) {
      return definition;
    }
  }
  return null;
}

function buildManagedPreset(
  row: PublicManagedCatalogRow,
): StylePreset | null {
  const snapshot = row.snapshot;
  if (!snapshot || snapshot.kind !== "preset") {
    return null;
  }
  const visual = snapshot.definition.visual;
  return {
    id: snapshot.slug,
    name: snapshot.title,
    description: snapshot.description,
    moduleShape: visual.moduleShape,
    finderShape: visual.finderShape,
    fill: { ...visual.fill, colors: [...visual.fill.colors] },
    background: { ...visual.background, colors: [...visual.background.colors] },
    grain: visual.grain,
    halftoneStrength: visual.halftoneStrength,
  };
}

/**
 * Merges published preset entries over the built-in studio presets.
 * A managed preset with a built-in slug overrides it; an archived mapping
 * hides the built-in preset. Custom published presets are appended.
 */
export function buildPublicStylePresets(
  rows: readonly PublicManagedCatalogRow[],
): StylePreset[] {
  const staticIds = new Set(STYLE_PRESETS.map((preset) => preset.id));
  const hidden = new Set<string>();
  const overrides = new Map<string, StylePreset>();
  const extras: { preset: StylePreset; sortOrder: number; title: string }[] = [];
  const sortedRows = [...rows].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.entryId.localeCompare(b.entryId),
  );

  for (const row of sortedRows) {
    if (!row.snapshot || row.snapshot.kind !== "preset") {
      continue;
    }
    const slug = row.snapshot.slug;
    if (LOCKED_PRESET_IDS.has(slug)) {
      continue;
    }
    if (row.status === "archived") {
      if (staticIds.has(slug)) {
        hidden.add(slug);
      }
      continue;
    }
    if (row.status !== "published") {
      continue;
    }
    const preset = buildManagedPreset(row);
    if (!preset) {
      continue;
    }
    if (staticIds.has(slug)) {
      overrides.set(slug, preset);
    } else {
      extras.push({
        preset,
        sortOrder: row.sortOrder,
        title: row.snapshot.title,
      });
    }
  }

  const merged: StylePreset[] = [];
  for (const preset of STYLE_PRESETS) {
    const override = overrides.get(preset.id);
    if (override) {
      merged.push(override);
      continue;
    }
    if (hidden.has(preset.id)) {
      continue;
    }
    merged.push(preset);
  }

  extras.sort(
    (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title),
  );
  for (const extra of extras) {
    merged.push(extra.preset);
  }
  return merged;
}

export function buildStudioSettingsFromDefinition(
  definition: CatalogDefinition,
): ReturnType<typeof buildCatalogSettings> {
  return {
    ...buildCatalogSettings(definition),
    size: DEFAULT_SETTINGS.size,
  };
}
