import { describe, expect, it } from "vitest";

import {
  buildCatalogSettings,
  buildPublishEvidence,
  buildVersionSnapshot,
  getDefaultVisualForPreset,
  REQUIRED_SCAN_TESTS,
  snapshotToCatalogInput,
  validateCatalogInput,
  validatePublishEvidence,
  validateVersionSnapshot,
  type CatalogDefinition,
  type CatalogInput,
  type CatalogVersionSnapshot,
  type VisualStyle,
} from "@/lib/admin/catalog-schema";
import type { ScanResult } from "@/types";

function validVisual(): VisualStyle {
  return {
    ...getDefaultVisualForPreset("paper-ink"),
    fill: { kind: "solid", colors: ["#141414"] },
    background: { kind: "solid", colors: ["#f4efe6"] },
  };
}

function validDefinition(): CatalogDefinition {
  return {
    schemaVersion: 1,
    builtInTemplateId: "restaurant-menu-tent",
    useCase: "restaurant-menu",
    badge: "Test kit",
    priority: true,
    note: "Demo sample note for a scan-tested menu template.",
    basePresetId: "paper-ink",
    payloadType: "url",
    samplePayload: "https://example.com/menu",
    frame: { kind: "table-tent", label: "Scan for menu" },
    requiresLogo: false,
    previewSize: 560,
    visual: validVisual(),
  };
}

function validInput(): CatalogInput {
  return {
    kind: "template",
    slug: "custom-menu-tent",
    title: "Custom Menu Tent",
    description: "A high-contrast table tent for testing catalog validation.",
    category: "Restaurant menu",
    sortOrder: 20,
    definition: validDefinition(),
  };
}

function mutableInput(): {
  root: Record<string, unknown>;
  definition: Record<string, unknown>;
  visual: Record<string, unknown>;
  frame: Record<string, unknown>;
} {
  const root = structuredClone(validInput()) as unknown as Record<
    string,
    unknown
  >;
  const definition = root.definition as Record<string, unknown>;
  const visual = definition.visual as Record<string, unknown>;
  const frame = definition.frame as Record<string, unknown>;
  return { root, definition, visual, frame };
}

const FIXED_NOW = new Date("2026-12-17T10:00:00.000Z");

function passedScan(overrides: Partial<ScanResult> = {}): ScanResult {
  return {
    status: "passed",
    tests: REQUIRED_SCAN_TESTS.map((name) => ({ name, ok: true })),
    contrastRatio: 7.42,
    notes: [],
    ...overrides,
  };
}

function validEvidence(): ReturnType<typeof buildPublishEvidence> {
  return buildPublishEvidence(
    passedScan(),
    "https://example.com/menu",
    FIXED_NOW,
  );
}

function expectInvalid(result: ReturnType<typeof validateCatalogInput>): string[] {
  expect(result.ok).toBe(false);
  return result.ok ? [] : result.errors;
}

describe("catalog input validation", () => {
  it("accepts a complete template, normalizes fields, and defaults optional values", () => {
    const { root, definition } = mutableInput();
    root.slug = "  Custom-Menu-Tent  ";
    root.title = "  Custom Menu Tent  ";
    definition.previewSize = undefined;

    const result = validateCatalogInput(root);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.slug).toBe("custom-menu-tent");
    expect(result.value.title).toBe("Custom Menu Tent");
    expect(result.value.definition.previewSize).toBe(560);
    expect(result.value.definition.schemaVersion).toBe(1);
    expect(result.value.definition.visual.moduleShape).toBe("hatch");
  });

  it("rejects unknown fields, invalid slugs, and out-of-range metadata", () => {
    const { root } = mutableInput();
    root.extra = true;

    const { root: badSlug, definition } = mutableInput();
    badSlug.slug = "Bad Slug!";
    definition.schemaVersion = 2;

    const { root: badMeta, definition: badDef } = mutableInput();
    badMeta.kind = "banner";
    badMeta.description = "short";
    badMeta.sortOrder = 4.5;
    badDef.presetId = "unexpected";

    const errors = [
      ...expectInvalid(validateCatalogInput(root)),
      ...expectInvalid(validateCatalogInput(badSlug)),
      ...expectInvalid(validateCatalogInput(badMeta)),
    ];

    expect(errors.join(" ")).toContain("entry.extra is not an allowed field.");
    expect(errors.join(" ")).toContain(
      "Slug must use lowercase letters, numbers, and single hyphens.",
    );
    expect(errors.join(" ")).toContain("Schema version must be 1.");
    expect(errors.join(" ")).toContain(
      "Catalog kind must be template, preset, or print_kit.",
    );
    expect(errors.join(" ")).toContain("Description must be at least 10 characters.");
    expect(errors.join(" ")).toContain(
      "Sort order must be an integer between -10000 and 10000.",
    );
    expect(errors.join(" ")).toContain(
      "definition.presetId is not an allowed field.",
    );
  });

  it("enforces template, preset, and print-kit specific mappings", () => {
    const { root, definition } = mutableInput();
    definition.useCase = null;
    expect(expectInvalid(validateCatalogInput(root)).join(" ")).toContain(
      "Templates require a use case.",
    );

    const { root: presetRoot, definition: presetDef, visual } = mutableInput();
    presetRoot.kind = "preset";
    presetDef.builtInTemplateId = "restaurant-menu-tent";
    presetDef.useCase = "wifi";
    presetDef.basePresetId = "missing-preset";
    visual.background = { kind: "solid", colors: ["#ffffff"] };
    const presetErrors = expectInvalid(validateCatalogInput(presetRoot)).join(" ");
    expect(presetErrors).toContain(
      "Presets cannot map to a built-in template.",
    );
    expect(presetErrors).toContain("Presets cannot have a use case.");
    expect(presetErrors).toContain("Base preset is not recognized.");

    const { root: unknownMappingRoot, definition: unknownMappingDef } =
      mutableInput();
    unknownMappingDef.builtInTemplateId = "not-a-template";
    expect(
      expectInvalid(validateCatalogInput(unknownMappingRoot)).join(" "),
    ).toContain("Built-in template mapping is not recognized.");

    const { root: printRoot, definition: printDef, visual: printVisual } =
      mutableInput();
    printRoot.kind = "print_kit";
    printDef.useCase = null;
    printVisual.background = { kind: "solid", colors: ["#ffffff"] };
    const printResult = validateCatalogInput(printRoot);
    expect(printResult.ok).toBe(true);
    if (printResult.ok) {
      expect(printResult.value.kind).toBe("print_kit");
      expect(printResult.value.definition.useCase).toBeNull();
    }
  });

  it("validates payload samples for each supported payload type", () => {
    const badSamples: Record<string, string> = {
      url: "example.com/no-scheme",
      wifi: "https://example.com/not-wifi",
      upi: "https://example.com/not-upi",
      email: "hello@example.com",
      phone: "12345",
      vcard: "not a vcard",
    };

    for (const [payloadType, samplePayload] of Object.entries(badSamples)) {
      const { root, definition } = mutableInput();
      definition.payloadType = payloadType;
      definition.samplePayload = samplePayload;
      const errors = expectInvalid(validateCatalogInput(root)).join(" ");
      expect(errors.length, payloadType).toBeGreaterThan(0);
    }

    const { root, definition } = mutableInput();
    definition.payloadType = "upi";
    definition.samplePayload =
      "upi://pay?pa=demo@okaxis&pn=Demo%20Store&tn=Counter%20payment";
    expect(validateCatalogInput(root).ok).toBe(true);

    const { root: wifiRoot, definition: wifiDef } = mutableInput();
    wifiDef.payloadType = "wifi";
    wifiDef.samplePayload =
      "WIFI:T:WPA;S:Studio Guest;P:guest-demo-2026;H:false;;";
    expect(validateCatalogInput(wifiRoot).ok).toBe(true);
  });

  it("validates frames, fills, visual bounds, and preview sizes", () => {
    const { root, definition, frame, visual } = mutableInput();
    frame.kind = "none";
    frame.label = "Should not be allowed";
    definition.previewSize = 2000;
    visual.grain = 1.5;
    visual.fill = { kind: "solid", colors: ["#111111", "#222222"] };
    visual.background = { kind: "gradient", colors: ["#ffffff"] };

    const errors = expectInvalid(validateCatalogInput(root)).join(" ");
    expect(errors).toContain("Frame label can only be used with a visible frame.");
    expect(errors).toContain("Preview size must be an integer between 320 and 1200.");
    expect(errors).toContain("Grain must be between 0 and 1.");
    expect(errors).toContain("definition.visual.fill solid fill needs exactly one color.");
    expect(errors).toContain(
      "definition.visual.background gradient fill needs at least two colors.",
    );

    const { root: gradientRoot, definition: gradientDef, visual: gradientVisual } =
      mutableInput();
    gradientVisual.fill = {
      kind: "gradient",
      colors: ["#111111", "#eeeeee", "#333333"],
      angle: 90,
    };
    gradientVisual.background = { kind: "solid", colors: ["#ffffff"] };
    gradientDef.frame = { kind: "card", label: "Scan" };
    const gradientResult = validateCatalogInput(gradientRoot);
    expect(gradientResult.ok).toBe(true);
    if (gradientResult.ok) {
      expect(gradientResult.value.definition.visual.fill).toEqual({
        kind: "gradient",
        colors: ["#111111", "#eeeeee", "#333333"],
        angle: 90,
      });
    }
  });
});

describe("catalog settings and evidence gates", () => {
  it("builds renderer settings from the stored definition in isolation", () => {
    const input = validInput();
    input.definition.frame = { kind: "table-tent", label: "Scan for menu" };
    const settings = buildCatalogSettings(input.definition);

    expect(settings).toMatchObject({
      text: "https://example.com/menu",
      payloadType: "url",
      quietZone: 4,
      size: 560,
      frame: { kind: "table-tent", label: "Scan for menu" },
      moduleShape: input.definition.visual.moduleShape,
      finderShape: input.definition.visual.finderShape,
      grain: input.definition.visual.grain,
      halftoneStrength: input.definition.visual.halftoneStrength,
    });
    expect(settings.fill).toEqual(input.definition.visual.fill);
    expect(settings.background).toEqual(input.definition.visual.background);

    settings.fill.colors[0] = "#ffffff";
    settings.background.colors[0] = "#000000";
    expect(input.definition.visual.fill.colors[0]).toBe("#141414");
    expect(input.definition.visual.background.colors[0]).toBe("#f4efe6");
  });

  it("round-trips validated input through version snapshots", () => {
    const input = validInput();
    const snapshot = buildVersionSnapshot(input);
    const result = validateVersionSnapshot(snapshot);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual(snapshot);
    expect(snapshotToCatalogInput(result.value)).toEqual(input);
  });

  it("accepts fresh passed evidence with all required tests at contrast >= 4:1", () => {
    const evidence = validEvidence();
    expect(evidence.status).toBe("passed");
    expect(evidence.tests.map((test) => test.name)).toEqual(
      Array.from(REQUIRED_SCAN_TESTS),
    );

    const result = validatePublishEvidence(
      evidence,
      validDefinition(),
      new Date(FIXED_NOW.getTime() + 60_000),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toEqual(evidence);
    }
  });

  it("rejects failed, risky, incomplete, low-contrast, mismatched, or malformed evidence", () => {
    const definition = validDefinition();
    const base = validEvidence();

    const failed = {
      ...base,
      status: "failed",
    };
    const risky = {
      ...base,
      status: "risky",
    };
    const missingTest = {
      ...base,
      tests: base.tests.filter((test) => test.name !== "1px blur decode"),
    };
    const failedTest = {
      ...base,
      tests: base.tests.map((test) =>
        test.name === "25% scale decode" ? { ...test, ok: false } : test,
      ),
    };
    const lowContrast = {
      ...base,
      contrastRatio: 3.99,
    };
    const mismatchedSample = {
      ...base,
      samplePayload: "https://example.com/other",
    };
    const unknownField = {
      ...base,
      extra: true,
    };
    const wrongRenderer = {
      ...base,
      renderer: "svg",
    };

    for (const [name, input] of Object.entries({
      failed,
      risky,
      missingTest,
      failedTest,
      lowContrast,
      mismatchedSample,
      unknownField,
      wrongRenderer,
    })) {
      const result = validatePublishEvidence(input, definition, FIXED_NOW);
      expect(result.ok, name).toBe(false);
    }

    const errors = expectInvalidEvidence(missingTest, definition);

    expect(errors.join(" ")).toContain(
      "ScanCheck test failed or missing: 1px blur decode.",
    );
    expect(expectInvalidEvidence(failedTest, definition).join(" ")).toContain(
      "ScanCheck test failed or missing: 25% scale decode.",
    );
    expect(expectInvalidEvidence(lowContrast, definition).join(" ")).toContain(
      "Contrast must be at least 4:1.",
    );
    expect(expectInvalidEvidence(failed, definition).join(" ")).toContain(
      "ScanCheck must pass before this entry can be published.",
    );
    expect(
      expectInvalidEvidence(mismatchedSample, definition).join(" "),
    ).toContain("ScanCheck evidence does not match the current sample payload.");
    expect(expectInvalidEvidence(unknownField, definition).join(" ")).toContain(
      "evidence.extra is not an allowed field.",
    );
    expect(expectInvalidEvidence(wrongRenderer, definition).join(" ")).toContain(
      "ScanCheck renderer is invalid.",
    );
  });

  it("rejects stale and future evidence timestamps", () => {
    const definition = validDefinition();
    const evidence = validEvidence();

    const stale = validatePublishEvidence(
      evidence,
      definition,
      new Date(FIXED_NOW.getTime() + 24 * 60 * 60 * 1000 + 1),
    );
    expect(stale.ok).toBe(false);
    if (!stale.ok) {
      expect(stale.errors.join(" ")).toContain(
        "ScanCheck evidence is older than 24 hours. Run it again.",
      );
    }

    const future = validatePublishEvidence(
      evidence,
      definition,
      new Date(FIXED_NOW.getTime() - 6 * 60 * 1000),
    );
    expect(future.ok).toBe(false);
    if (!future.ok) {
      expect(future.errors.join(" ")).toContain(
        "ScanCheck timestamp is in the future.",
      );
    }
  });

  it("rejects non-object evidence", () => {
    expect(validatePublishEvidence(null, validDefinition()).ok).toBe(false);
    expect(validatePublishEvidence([], validDefinition()).ok).toBe(false);
  });
});

function expectInvalidEvidence(
  input: unknown,
  definition: CatalogDefinition,
): string[] {
  const result = validatePublishEvidence(input, definition, FIXED_NOW);
  expect(result.ok).toBe(false);
  return result.ok ? [] : result.errors;
}

describe("catalog version types", () => {
  it("keeps snapshot definition fields in sync with the catalog input", () => {
    const snapshot: CatalogVersionSnapshot = buildVersionSnapshot(validInput());
    expect(snapshot.kind).toBe("template");
    expect(snapshot.slug).toBe("custom-menu-tent");
    expect(snapshot.definition.builtInTemplateId).toBe("restaurant-menu-tent");
    expect(snapshot.definition.samplePayload).toBe("https://example.com/menu");
  });
});
