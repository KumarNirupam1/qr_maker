import { describe, expect, it } from "vitest";

import {
  buildPublicCatalogCards,
  buildPublicStylePresets,
  buildStudioSettingsFromDefinition,
  findPublicDefinitionForUseCase,
  type PublicManagedCatalogRow,
} from "@/lib/admin/catalog-public-merge";
import type {
  CatalogDefinition,
  CatalogStatus,
  CatalogVersionSnapshot,
  VisualStyle,
} from "@/lib/admin/catalog-schema";
import {
  CATALOG_TEMPLATES,
  getCatalogCardModels,
  type CatalogCardModel,
} from "@/lib/catalog";
import { getFrameKindLabel } from "@/lib/frame-kinds";
import { DEFAULT_SETTINGS, STYLE_PRESETS } from "@/lib/presets";
import { parseSettingsFromSearch } from "@/lib/url-state";

const SAMPLE_URL = "https://example.com/studio";

function visual(overrides: Partial<VisualStyle> = {}): VisualStyle {
  return {
    moduleShape: "square",
    finderShape: "square",
    fill: { kind: "solid", colors: ["#141414"] },
    background: { kind: "solid", colors: ["#ffffff"] },
    grain: 0,
    halftoneStrength: 0.5,
    ...overrides,
  };
}

function templateDefinition(
  overrides: Partial<CatalogDefinition> = {},
): CatalogDefinition {
  return {
    schemaVersion: 1,
    builtInTemplateId: "restaurant-menu-tent",
    useCase: "restaurant-menu",
    badge: "Studio kit",
    priority: true,
    note: "Updated managed note for this template.",
    basePresetId: "paper-ink",
    payloadType: "url",
    samplePayload: SAMPLE_URL,
    frame: { kind: "table-tent", label: "Scan for menu" },
    requiresLogo: false,
    previewSize: 640,
    visual: visual({
      moduleShape: "dot",
      finderShape: "circle",
      fill: { kind: "gradient", colors: ["#14375f", "#2d6da3"], angle: 30 },
      background: { kind: "solid", colors: ["#faf5eb"] },
      grain: 0.15,
      halftoneStrength: 0.65,
    }),
    ...overrides,
  };
}

function presetDefinition(
  overrides: Partial<CatalogDefinition> = {},
): CatalogDefinition {
  return templateDefinition({
    builtInTemplateId: null,
    useCase: null,
    priority: false,
    frame: { kind: "none" },
    previewSize: 400,
    visual: visual({
      moduleShape: "dot",
      finderShape: "circle",
      fill: { kind: "gradient", colors: ["#0f172a", "#3b82f6"], angle: 60 },
      background: { kind: "solid", colors: ["#f8fafc"] },
      grain: 0.2,
      halftoneStrength: 0.7,
    }),
    ...overrides,
  });
}

function templateSnapshot(
  overrides: Partial<CatalogVersionSnapshot> = {},
): CatalogVersionSnapshot {
  return {
    kind: "template",
    slug: "studio-menu-tent",
    title: "Studio Menu Tent",
    description:
      "A managed dot-textured menu tent description for gallery cards.",
    category: "Restaurant menu",
    sortOrder: 5,
    definition: templateDefinition(),
    ...overrides,
  };
}

function presetSnapshot(
  overrides: Partial<CatalogVersionSnapshot> = {},
): CatalogVersionSnapshot {
  return {
    kind: "preset",
    slug: "paper-ink",
    title: "Ink at Night",
    description: "Bright dots over a deep midnight background.",
    category: "Signature styles",
    sortOrder: 40,
    definition: presetDefinition(),
    ...overrides,
  };
}

function managedRow(
  entryId: string,
  status: CatalogStatus,
  sortOrder: number,
  snapshot: CatalogVersionSnapshot | null,
): PublicManagedCatalogRow {
  return { entryId, status, sortOrder, snapshot };
}

function cardForUseCase(
  cards: CatalogCardModel[],
  useCase: CatalogCardModel["useCase"],
): CatalogCardModel | undefined {
  return cards.find((card) => card.useCase === useCase);
}

describe("public catalog card merging", () => {
  it("falls back to the built-in catalog when there are no managed rows", () => {
    expect(buildPublicCatalogCards([])).toEqual(getCatalogCardModels());
  });

  it("overrides a built-in template in place with the published snapshot", () => {
    const definition = templateDefinition({
      priority: true,
      badge: "Managed priority kit",
      requiresLogo: true,
      note: "Managed note shown in the use-case panel.",
      payloadType: "url",
      samplePayload: "https://example.com/managed-menu",
      frame: { kind: "counter-card", label: "Scan the menu" },
      previewSize: 720,
      visual: visual({
        moduleShape: "pixel",
        finderShape: "square",
        fill: { kind: "solid", colors: ["#14213d"] },
        background: { kind: "solid", colors: ["#fff7e6"] },
      }),
    });
    const snapshot = templateSnapshot({
      slug: "restaurant-menu-tent",
      title: "Managed Menu Tent",
      description: "Managed description that replaces the built-in card copy.",
      definition,
    });

    const cards = buildPublicCatalogCards([
      managedRow("managed-template", "published", 5, snapshot),
    ]);
    const staticCards = getCatalogCardModels();

    expect(cards).toHaveLength(staticCards.length);
    expect(cards[0]).toMatchObject({
      id: "managed-template",
      name: "Managed Menu Tent",
      useCase: "restaurant-menu",
      useCaseLabel: "Restaurant menu",
      useCaseHref: "/qr-code-for-restaurant-menu",
      description: "Managed description that replaces the built-in card copy.",
      badge: "Managed priority kit",
      priority: true,
      payloadLabel: "URL",
      note: "Managed note shown in the use-case panel.",
      previewBackground: "#fff7e6",
      previewSize: 720,
      requiresLogo: true,
    });
    expect(cards[0]?.previewSettings).toMatchObject({
      size: 720,
      text: "https://example.com/managed-menu",
      quietZone: 4,
      moduleShape: "pixel",
      finderShape: "square",
      frame: { kind: "counter-card", label: "Scan the menu" },
    });
    expect(cards[0]?.href.startsWith("/create?")).toBe(true);
    const parsed = parseSettingsFromSearch(
      cards[0]?.href.slice("/create?".length) ?? "",
    );
    expect(parsed.found).toBe(true);
    if (parsed.found) {
      expect(parsed.settings.text).toBe("https://example.com/managed-menu");
      expect(parsed.settings.frame).toEqual({
        kind: "counter-card",
        label: "Scan the menu",
      });
      expect(parsed.settings.size).toBe(1024);
      expect(parsed.settings.quietZone).toBe(4);
    }
    expect(cards.slice(1)).toEqual(staticCards.slice(1));
  });

  it("appends published custom templates and print kits after built-ins", () => {
    const printKitSnapshot: CatalogVersionSnapshot = {
      kind: "print_kit",
      slug: "custom-ticket-kit",
      title: "Custom Ticket Kit",
      description: "A managed print kit with a ticket-style frame and blank badge.",
      category: "Event kit",
      sortOrder: 20,
      definition: templateDefinition({
        builtInTemplateId: null,
        useCase: "wedding",
        badge: "",
        frame: { kind: "ticket", label: "Scan to RSVP" },
        previewSize: 520,
      }),
    };
    const customTemplate = templateSnapshot({
      slug: "custom-review-postcard",
      title: "Custom Review Postcard",
      description: "A managed custom review card appended after built-ins.",
      definition: templateDefinition({
        builtInTemplateId: null,
        useCase: "google-reviews",
        previewSize: 500,
      }),
      sortOrder: -10,
    });

    const cards = buildPublicCatalogCards([
      managedRow("custom-late", "published", 20, printKitSnapshot),
      managedRow("custom-early", "published", -10, customTemplate),
    ]);
    const staticCards = getCatalogCardModels();

    expect(cards.slice(0, staticCards.length)).toEqual(staticCards);
    expect(cards.slice(staticCards.length).map((card) => card.id)).toEqual([
      "custom-early",
      "custom-late",
    ]);
    expect(cards[staticCards.length]?.name).toBe("Custom Review Postcard");
    expect(cards[staticCards.length + 1]).toMatchObject({
      name: "Custom Ticket Kit",
      badge: "Print kit",
      previewSize: 520,
      previewSettings: { size: 520 },
      layoutLabel: getFrameKindLabel("ticket"),
      previewBackground: "#faf5eb",
    });
  });

  it("never exposes draft entries and hides archived built-ins", () => {
    const draftOverride = managedRow(
      "draft-override",
      "draft",
      0,
      templateSnapshot({
        title: "Draft Menu Tent",
        definition: templateDefinition({
          builtInTemplateId: "restaurant-menu-tent",
          useCase: "restaurant-menu",
        }),
      }),
    );
    const draftExtra = managedRow(
      "draft-extra",
      "draft",
      -5,
      templateSnapshot({
        slug: "draft-extra",
        title: "Draft Extra Card",
        definition: templateDefinition({
          builtInTemplateId: null,
          useCase: "company-logo",
        }),
      }),
    );
    expect(
      buildPublicCatalogCards([draftOverride, draftExtra]),
    ).toEqual(getCatalogCardModels());

    const archivedBuiltIn = managedRow(
      "archived-google",
      "archived",
      0,
      templateSnapshot({
        slug: "google-review-counter-card",
        definition: templateDefinition({
          builtInTemplateId: "google-review-counter-card",
          useCase: "google-reviews",
        }),
      }),
    );
    const archivedDraftLike = managedRow("archived-without-version", "archived", 0, null);
    const archivedExtra = managedRow(
      "archived-extra",
      "archived",
      0,
      templateSnapshot({
        slug: "archived-extra",
        title: "Archived Extra",
        definition: templateDefinition({
          builtInTemplateId: null,
          useCase: "company-logo",
        }),
      }),
    );

    const cards = buildPublicCatalogCards([
      archivedBuiltIn,
      archivedDraftLike,
      archivedExtra,
    ]);
    expect(cards).toHaveLength(CATALOG_TEMPLATES.length - 1);
    expect(cardForUseCase(cards, "google-reviews")).toBeUndefined();
    expect(cards.some((card) => card.name === "Archived Extra")).toBe(false);
  });

  it("ignores preset rows and malformed snapshots when building gallery cards", () => {
    const presetRow = managedRow("preset-row", "published", 0, presetSnapshot());
    const nullSnapshotRow = managedRow("missing-snapshot", "published", 0, null);
    const nullSnapshotArchived = managedRow("missing-archive", "archived", 0, null);

    expect(
      buildPublicCatalogCards([presetRow, nullSnapshotRow, nullSnapshotArchived]),
    ).toEqual(getCatalogCardModels());
  });
});

describe("public style preset merging", () => {
  it("falls back to the built-in presets when there are no managed rows", () => {
    expect(buildPublicStylePresets([])).toEqual(STYLE_PRESETS);
  });

  it("overrides a built-in preset slug while preserving catalog order", () => {
    const snapshot = presetSnapshot({
      slug: "paper-ink",
      title: "Paper Ink Midnight",
      description: "Managed override with bright dots on midnight paper.",
      definition: presetDefinition({
        visual: visual({
          moduleShape: "dot",
          finderShape: "circle",
          fill: { kind: "gradient", colors: ["#fefefe", "#c0ffee"], angle: 120 },
          background: { kind: "solid", colors: ["#05070a"] },
          grain: 0.1,
          halftoneStrength: 0.25,
        }),
      }),
    });
    const merged = buildPublicStylePresets([
      managedRow("preset-override", "published", 40, snapshot),
    ]);
    const paperIndex = STYLE_PRESETS.findIndex((preset) => preset.id === "paper-ink");

    expect(merged).toHaveLength(STYLE_PRESETS.length);
    expect(merged[paperIndex]).toEqual({
      id: "paper-ink",
      name: "Paper Ink Midnight",
      description: "Managed override with bright dots on midnight paper.",
      moduleShape: "dot",
      finderShape: "circle",
      fill: { kind: "gradient", colors: ["#fefefe", "#c0ffee"], angle: 120 },
      background: { kind: "solid", colors: ["#05070a"] },
      grain: 0.1,
      halftoneStrength: 0.25,
    });
    expect(merged.filter((preset, index) => index !== paperIndex)).toEqual(
      STYLE_PRESETS.filter((_, index) => index !== paperIndex),
    );
    expect(STYLE_PRESETS[paperIndex]?.name).toBe("Paper Ink");
  });

  it("appends published custom presets in sort order and ignores drafts", () => {
    const sunrise = presetSnapshot({
      slug: "sunrise-pixels",
      title: "Sunrise Pixels",
      description: "A warm pixel-grid managed preset.",
      sortOrder: 30,
      definition: presetDefinition({
        visual: visual({
          moduleShape: "pixel",
          fill: { kind: "solid", colors: ["#9a3412"] },
          background: { kind: "solid", colors: ["#fff7ed"] },
        }),
      }),
    });
    const mono = presetSnapshot({
      slug: "studio-mono",
      title: "Studio Mono",
      description: "A monochrome rounded preset.",
      sortOrder: -10,
      definition: presetDefinition({
        visual: visual({
          moduleShape: "rounded",
          finderShape: "rounded",
          fill: { kind: "solid", colors: ["#111111"] },
          background: { kind: "solid", colors: ["#eeeeee"] },
        }),
      }),
    });
    const draft = presetSnapshot({
      slug: "draft-preset",
      title: "Draft Preset",
      sortOrder: -100,
    });

    const merged = buildPublicStylePresets([
      managedRow("sunrise", "published", 30, sunrise),
      managedRow("mono", "published", -10, mono),
      managedRow("draft", "draft", -100, draft),
    ]);

    expect(merged.slice(0, STYLE_PRESETS.length)).toEqual(STYLE_PRESETS);
    expect(merged.slice(STYLE_PRESETS.length).map((preset) => preset.id)).toEqual(
      ["studio-mono", "sunrise-pixels"],
    );
    expect(merged[STYLE_PRESETS.length]).toMatchObject({
      id: "studio-mono",
      name: "Studio Mono",
      description: "A monochrome rounded preset.",
      moduleShape: "rounded",
      finderShape: "rounded",
      fill: { kind: "solid", colors: ["#111111"] },
      background: { kind: "solid", colors: ["#eeeeee"] },
    });
  });

  it("hides archived built-in preset slugs and ignores archived custom rows", () => {
    const archivedBuiltIn = managedRow(
      "archive-paper",
      "archived",
      0,
      presetSnapshot({ slug: "paper-ink" }),
    );
    const archivedNull = managedRow("archive-null", "archived", 0, null);
    const archivedCustom = managedRow(
      "archive-custom",
      "archived",
      0,
      presetSnapshot({ slug: "custom-retired", title: "Retired Preset" }),
    );
    const draftBuiltIn = managedRow(
      "draft-paper",
      "draft",
      0,
      presetSnapshot({ slug: "terracotta-riso", title: "Draft Override" }),
    );

    const merged = buildPublicStylePresets([
      archivedBuiltIn,
      archivedNull,
      archivedCustom,
      draftBuiltIn,
    ]);

    expect(merged.some((preset) => preset.id === "paper-ink")).toBe(false);
    expect(merged.some((preset) => preset.id === "custom-retired")).toBe(false);
    expect(merged).toHaveLength(STYLE_PRESETS.length - 1);
    expect(merged.find((preset) => preset.id === "terracotta-riso")?.name).toBe(
      "Terracotta Riso",
    );
  });

  it("locks the new curated presets against overrides and archival", () => {
    const override = managedRow(
      "override-violet",
      "published",
      0,
      presetSnapshot({ slug: "violet-bloom", title: "Legacy Override" }),
    );
    const archived = managedRow(
      "archive-lagoon",
      "archived",
      0,
      presetSnapshot({ slug: "lagoon-blue" }),
    );

    const merged = buildPublicStylePresets([override, archived]);

    expect(merged).toEqual(STYLE_PRESETS);
    expect(merged.find((preset) => preset.id === "violet-bloom")?.name).toBe(
      "Violet Bloom",
    );
    expect(merged.some((preset) => preset.id === "lagoon-blue")).toBe(true);
  });

  it("does not let style arrays leak back into the stored snapshot", () => {
    const snapshot = presetSnapshot({
      slug: "isolated-style",
      definition: presetDefinition(),
    });
    const merged = buildPublicStylePresets([
      managedRow("isolated", "published", 0, snapshot),
    ]);
    const custom = merged.find((preset) => preset.id === "isolated-style");

    expect(custom).toBeDefined();
    if (!custom) return;
    custom.fill.colors[0] = "#ffffff";
    custom.background.colors[0] = "#000000";
    expect(snapshot.definition.visual.fill.colors[0]).toBe("#0f172a");
    expect(snapshot.definition.visual.background.colors[0]).toBe("#f8fafc");
  });
});

describe("public use-case and studio definition helpers", () => {
  it("finds only a published managed override for the primary built-in mapping", () => {
    const matchingDefinition = templateDefinition({
      builtInTemplateId: "restaurant-menu-tent",
      useCase: "restaurant-menu",
      samplePayload: "https://example.com/managed",
    });
    const matching = managedRow(
      "managed-menu",
      "published",
      10,
      templateSnapshot({
        slug: "restaurant-menu-tent",
        definition: matchingDefinition,
      }),
    );
    const draft = managedRow(
      "draft-menu",
      "draft",
      0,
      templateSnapshot({ definition: matchingDefinition }),
    );
    const otherUseCase = managedRow(
      "managed-wifi",
      "published",
      0,
      templateSnapshot({
        slug: "guest-wifi-tent",
        definition: templateDefinition({
          builtInTemplateId: "guest-wifi-tent",
          useCase: "wifi",
        }),
      }),
    );
    const customSameUseCase = managedRow(
      "managed-custom",
      "published",
      0,
      templateSnapshot({
        slug: "custom-menu",
        definition: templateDefinition({
          builtInTemplateId: null,
          useCase: "restaurant-menu",
        }),
      }),
    );
    const archived = managedRow(
      "archived-menu",
      "archived",
      0,
      templateSnapshot({ definition: matchingDefinition }),
    );

    expect(
      findPublicDefinitionForUseCase(
        [draft, otherUseCase, customSameUseCase, matching],
        "restaurant-menu",
        "restaurant-menu-tent",
      ),
    ).toEqual(matchingDefinition);
    expect(
      findPublicDefinitionForUseCase(
        [draft, otherUseCase, customSameUseCase],
        "restaurant-menu",
        "restaurant-menu-tent",
      ),
    ).toBeNull();
    expect(
      findPublicDefinitionForUseCase(
        [otherUseCase],
        "wifi",
        "restaurant-menu-tent",
      ),
    ).toBeNull();
    expect(
      findPublicDefinitionForUseCase(
        [archived],
        "restaurant-menu",
        "restaurant-menu-tent",
      ),
    ).toBeNull();
  });

  it("builds studio settings at export size without losing preview metadata", () => {
    const definition = templateDefinition({
      previewSize: 720,
      samplePayload: "https://example.com/studio-template",
      frame: { kind: "sticker", label: "Scan me" },
    });
    const settings = buildStudioSettingsFromDefinition(definition);

    expect(settings).toMatchObject({
      size: DEFAULT_SETTINGS.size,
      quietZone: 4,
      text: "https://example.com/studio-template",
      payloadType: "url",
      frame: { kind: "sticker", label: "Scan me" },
      moduleShape: definition.visual.moduleShape,
      finderShape: definition.visual.finderShape,
      grain: definition.visual.grain,
      halftoneStrength: definition.visual.halftoneStrength,
    });
    expect(settings.size).toBe(1024);
    expect(settings.size).not.toBe(definition.previewSize);
    expect(settings.fill).toEqual(definition.visual.fill);
    expect(settings.background).toEqual(definition.visual.background);

    settings.fill.colors[0] = "#abcdef";
    expect(definition.visual.fill.colors[0]).not.toBe("#abcdef");
  });
});
