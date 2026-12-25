import { describe, expect, it } from "vitest";

import {
  buildPublicCatalogCards,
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
import { DEFAULT_SETTINGS } from "@/lib/presets";
import { parseSettingsFromSearch } from "@/lib/url-state";

const SAMPLE_URL = "https://example.com/studio";

function visual(overrides: Partial<VisualStyle> = {}): VisualStyle {
  return {
    moduleShape: "square",
    finderShape: "square",
    fill: { kind: "solid", colors: ["#141414"] },
    background: { kind: "solid", colors: ["#ffffff"] },
    artisticStyle: "none",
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
    styleId: "circles",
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
    }),
    ...overrides,
  };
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
        moduleShape: "dot",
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
      moduleShape: "dot",
      finderShape: "square",
      frame: { kind: "counter-card", label: "Scan the menu" },
    });
    expect(cards[0]?.href.startsWith("/create?")).toBe(true);
    const hrefParams = new URLSearchParams(
      cards[0]?.href.slice("/create?".length) ?? "",
    );
    expect(hrefParams.has("text")).toBe(false);
    expect(hrefParams.get("type")).toBe("url");
    const parsed = parseSettingsFromSearch(hrefParams.toString());
    expect(parsed.found).toBe(true);
    if (parsed.found) {
      expect(parsed.settings.text).toBe(DEFAULT_SETTINGS.text);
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

  it("ignores malformed snapshots when building gallery cards", () => {
    const nullUseCase = managedRow(
      "no-use-case",
      "published",
      0,
      templateSnapshot({
        slug: "no-use-case",
        definition: templateDefinition({
          builtInTemplateId: null,
          useCase: null,
        }),
      }),
    );
    const nullSnapshotRow = managedRow("missing-snapshot", "published", 0, null);
    const nullSnapshotArchived = managedRow("missing-archive", "archived", 0, null);

    expect(
      buildPublicCatalogCards([nullUseCase, nullSnapshotRow, nullSnapshotArchived]),
    ).toEqual(getCatalogCardModels());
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
      artisticStyle: definition.visual.artisticStyle,
    });
    expect(settings.size).toBe(1024);
    expect(settings.size).not.toBe(definition.previewSize);
    expect(settings.fill).toEqual(definition.visual.fill);
    expect(settings.background).toEqual(definition.visual.background);

    settings.fill.colors[0] = "#abcdef";
    expect(definition.visual.fill.colors[0]).not.toBe("#abcdef");
  });
});
