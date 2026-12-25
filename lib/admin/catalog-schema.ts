import { CATALOG_TEMPLATES, CATALOG_USE_CASES, type UseCaseId } from "@/lib/catalog";
import { CONTRAST_PASSED_MIN } from "@/lib/contrast";
import { FRAME_KINDS } from "@/lib/frame-kinds";
import {
  DEFAULT_SETTINGS,
  QR_STYLES,
  getQRStyle,
  getStylePatch,
  type QRStyleId,
} from "@/lib/presets";
import type {
  ArtisticStyle,
  FinderShape,
  Fill,
  FrameOptions,
  ModuleShape,
  PayloadType,
  ScanResult,
  StyleSettings,
} from "@/types";

export const CATALOG_KINDS = ["template", "print_kit"] as const;
export type CatalogKind = (typeof CATALOG_KINDS)[number];

export const CATALOG_STATUSES = ["draft", "published", "archived"] as const;
export type CatalogStatus = (typeof CATALOG_STATUSES)[number];

export const CATALOG_KIND_LABELS: Record<CatalogKind, string> = {
  template: "Use-case template",
  print_kit: "Print kit",
};

export const CATALOG_STATUS_LABELS: Record<CatalogStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export const CATALOG_PAYLOAD_TYPES = [
  "url",
  "text",
  "wifi",
  "upi",
  "email",
  "phone",
  "vcard",
  "pdf",
  "file",
  "multi-url",
  "socials",
  "app",
] as const satisfies readonly PayloadType[];

const MODULE_SHAPES = [
  "square",
  "rounded",
  "thin",
  "smooth",
  "dot",
] as const satisfies readonly ModuleShape[];
const FINDER_SHAPES = [
  "square",
  "rounded",
  "thin",
  "circle",
] as const satisfies readonly FinderShape[];

export const REQUIRED_SCAN_TESTS = [
  "Full-size decode",
  "Exact content match",
  "50% scale decode",
  "25% scale decode",
  "1px blur decode",
  "Contrast >= 4:1",
] as const;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SAMPLE_LENGTH = 900;
const MAX_PREVIEW_SIZE = 1200;
const MIN_PREVIEW_SIZE = 320;
const MAX_SORT_ORDER = 10_000;
const EVIDENCE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const EVIDENCE_FUTURE_SKEW_MS = 5 * 60 * 1000;

export interface VisualStyle {
  moduleShape: ModuleShape;
  finderShape: FinderShape;
  fill: Fill;
  background: Fill;
  artisticStyle: ArtisticStyle;
}

export interface CatalogDefinition {
  schemaVersion: 1;
  builtInTemplateId: string | null;
  useCase: UseCaseId | null;
  badge: string;
  priority: boolean;
  note: string;
  styleId: QRStyleId;
  payloadType: PayloadType;
  samplePayload: string;
  frame: FrameOptions;
  requiresLogo: boolean;
  previewSize: number;
  visual: VisualStyle;
}

export interface CatalogInput {
  kind: CatalogKind;
  slug: string;
  title: string;
  description: string;
  category: string;
  sortOrder: number;
  definition: CatalogDefinition;
}

export type ValidationFailure = { ok: false; errors: string[] };
export type ValidationResult<T> = { ok: true; value: T } | ValidationFailure;

export interface ScanTestEvidence {
  name: string;
  ok: boolean;
}

export interface PublishEvidence {
  schemaVersion: 1;
  renderer: "canvas";
  samplePayload: string;
  status: "passed";
  contrastRatio: number;
  tests: ScanTestEvidence[];
  checkedAt: string;
}

export interface PublishEvidenceDraft {
  schemaVersion: 1;
  renderer: "canvas";
  samplePayload: string;
  status: ScanResult["status"];
  contrastRatio: number;
  tests: ScanTestEvidence[];
  checkedAt: string;
}

export interface CatalogVersionSnapshot {
  kind: CatalogKind;
  slug: string;
  title: string;
  description: string;
  category: string;
  sortOrder: number;
  definition: CatalogDefinition;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function rejectUnknownKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  path: string,
  errors: string[],
): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      errors.push(`${path}.${key} is not an allowed field.`);
    }
  }
}

function asTrimmedText(
  value: unknown,
  label: string,
  min: number,
  max: number,
  errors: string[],
): string {
  if (typeof value !== "string") {
    errors.push(`${label} is required.`);
    return "";
  }
  const trimmed = value.trim();
  if (trimmed.length < min) {
    errors.push(`${label} must be at least ${min} characters.`);
  }
  if (trimmed.length > max) {
    errors.push(`${label} must be at most ${max} characters.`);
  }
  return trimmed;
}

function asBoolean(
  value: unknown,
  label: string,
  errors: string[],
): boolean {
  if (typeof value !== "boolean") {
    errors.push(`${label} must be true or false.`);
    return false;
  }
  return value;
}

function asInteger(
  value: unknown,
  label: string,
  min: number,
  max: number,
  errors: string[],
): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < min ||
    value > max
  ) {
    errors.push(`${label} must be an integer between ${min} and ${max}.`);
    return min;
  }
  return value;
}

function asNumber(
  value: unknown,
  label: string,
  min: number,
  max: number,
  errors: string[],
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  ) {
    errors.push(`${label} must be between ${min} and ${max}.`);
    return min;
  }
  return value;
}

function validateFill(
  value: unknown,
  label: string,
  errors: string[],
): Fill {
  if (!isRecord(value)) {
    errors.push(`${label} must be a structured color object.`);
    return { kind: "solid", colors: ["#000000"] };
  }
  rejectUnknownKeys(value, ["kind", "colors", "angle"], label, errors);

  const kind = value.kind === "gradient" ? "gradient" : "solid";
  if (value.kind !== "solid" && value.kind !== "gradient") {
    errors.push(`${label} kind must be "solid" or "gradient".`);
  }

  const rawColors = Array.isArray(value.colors) ? value.colors : [];
  if (value.colors !== undefined && !Array.isArray(value.colors)) {
    errors.push(`${label} colors must be a list of hex values.`);
  }
  if (rawColors.length === 0 || rawColors.length > 3) {
    errors.push(`${label} must have 1–3 hex colors.`);
  }

  const colors: string[] = [];
  for (const color of rawColors) {
    if (typeof color !== "string" || !HEX_COLOR.test(color)) {
      errors.push(`${label} colors must use 6-digit hex values like #141414.`);
    } else {
      colors.push(color.toLowerCase());
    }
  }

  if (kind === "solid") {
    if (rawColors.length !== 1) {
      errors.push(`${label} solid fill needs exactly one color.`);
    }
    return { kind, colors: [colors[0] ?? "#000000"] };
  }

  if (rawColors.length < 2) {
    errors.push(`${label} gradient fill needs at least two colors.`);
  }
  const angle =
    value.angle === undefined
      ? 45
      : asNumber(value.angle, `${label}.angle`, 0, 360, errors);
  return {
    kind,
    colors: colors.slice(0, 3).length >= 2 ? colors.slice(0, 3) : ["#000000", "#ffffff"],
    angle,
  };
}

function validateVisual(
  value: unknown,
  errors: string[],
): VisualStyle {
  if (!isRecord(value)) {
    errors.push("Style settings are required.");
    return {
      ...getStylePatch(getQRStyle("classic")),
      fill: { kind: "solid", colors: ["#141414"] },
      background: { kind: "solid", colors: ["#ffffff"] },
      artisticStyle: "none",
    };
  }
  rejectUnknownKeys(
    value,
    [
      "moduleShape",
      "finderShape",
      "fill",
      "background",
      "artisticStyle",
    ],
    "definition.visual",
    errors,
  );

  const moduleShape = MODULE_SHAPES.includes(value.moduleShape as ModuleShape)
    ? (value.moduleShape as ModuleShape)
    : "square";
  if (!MODULE_SHAPES.includes(value.moduleShape as ModuleShape)) {
    errors.push("Module shape is not supported.");
  }
  const finderShape = FINDER_SHAPES.includes(value.finderShape as FinderShape)
    ? (value.finderShape as FinderShape)
    : "square";
  if (!FINDER_SHAPES.includes(value.finderShape as FinderShape)) {
    errors.push("Finder shape is not supported.");
  }
  const artisticStyle: ArtisticStyle =
    value.artisticStyle === "circuit" ||
    value.artisticStyle === "ink" ||
    value.artisticStyle === "mosaic" ||
    value.artisticStyle === "none"
      ? value.artisticStyle
      : "none";
  if (
    value.artisticStyle !== undefined &&
    value.artisticStyle !== "none" &&
    value.artisticStyle !== "circuit" &&
    value.artisticStyle !== "ink" &&
    value.artisticStyle !== "mosaic"
  ) {
    errors.push("Artistic style is not supported.");
  }

  return {
    moduleShape,
    finderShape,
    fill: validateFill(value.fill, "definition.visual.fill", errors),
    background: validateFill(
      value.background,
      "definition.visual.background",
      errors,
    ),
    artisticStyle,
  };
}

function validateFrame(value: unknown, errors: string[]): FrameOptions {
  if (!isRecord(value)) {
    errors.push("Frame settings are required.");
    return { kind: "none" };
  }
  rejectUnknownKeys(value, ["kind", "label"], "definition.frame", errors);
  const kind = FRAME_KINDS.includes(value.kind as FrameOptions["kind"])
    ? (value.kind as FrameOptions["kind"])
    : null;
  if (!kind) {
    errors.push("Frame kind is not supported.");
  }

  const label =
    value.label === undefined
      ? ""
      : asTrimmedText(value.label, "Frame label", 0, 60, errors);
  if (kind === "none" && label) {
    errors.push("Frame label can only be used with a visible frame.");
  }
  return {
    kind: kind ?? "none",
    ...(label ? { label } : {}),
  };
}

function validateSamplePayload(
  payloadType: PayloadType,
  raw: string,
  errors: string[],
): string {
  const value = raw.trim();
  if (!value) {
    errors.push("Sample payload is required.");
    return "";
  }
  if (value.length > MAX_SAMPLE_LENGTH) {
    errors.push(
      `Sample payload must be at most ${MAX_SAMPLE_LENGTH} characters.`,
    );
  }
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value)) {
    errors.push("Sample payload contains unsupported control characters.");
  }

  switch (payloadType) {
    case "url":
      if (
        !/^https?:\/\/\S+$/i.test(value) ||
        value.length > 800 ||
        /\s/.test(value)
      ) {
        errors.push("URL sample must start with http:// or https:// and contain no spaces.");
      }
      break;
    case "wifi":
      if (!/^WIFI:/i.test(value)) {
        errors.push("Wi-Fi sample must use the WIFI: URI format.");
      }
      break;
    case "upi":
      if (!/^upi:\/\/pay\?/i.test(value)) {
        errors.push("UPI sample must start with upi://pay?.");
      }
      break;
    case "email":
      if (!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+/i.test(value)) {
        errors.push("Email sample must use a mailto:name@example.com format.");
      }
      break;
    case "phone":
      if (!/^tel:\+?[0-9(). -]{5,}$/i.test(value)) {
        errors.push("Phone sample must use a tel: format with 5–20 digits.");
      }
      break;
    case "vcard":
      if (!/^BEGIN:VCARD[\s\S]*END:VCARD$/i.test(value)) {
        errors.push("vCard sample must start with BEGIN:VCARD and end with END:VCARD.");
      }
      break;
    case "pdf":
      if (!/^https?:\/\/\S+$/i.test(value) || /\s/.test(value)) {
        errors.push("PDF sample must be a public http(s) link to a PDF.");
      }
      break;
    case "file":
      if (!/^https?:\/\/\S+$/i.test(value) || /\s/.test(value)) {
        errors.push("File sample must be a public http(s) link to a file.");
      }
      break;
    case "app":
      if (!/^https?:\/\/\S+$/i.test(value) || /\s/.test(value)) {
        errors.push("App sample must be an http(s) App Store, Google Play, or universal link.");
      }
      break;
    case "multi-url": {
      const lines = value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length < 2 || lines.length > 6) {
        errors.push("Multi-URL sample must contain 2–6 labeled or plain http(s) links, one per line.");
      } else if (
        !lines.every((line) =>
          /^(?:(.*):\s+)?https?:\/\/\S+$/i.test(line),
        )
      ) {
        errors.push("Each multi-URL sample line must be a link or 'Label: link'.");
      }
      break;
    }
    case "socials": {
      const lines = value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (
        lines.length === 0 ||
        !lines.every((line) => /^[A-Za-z0-9 ()]+:\s+https?:\/\/\S+$/i.test(line))
      ) {
        errors.push("Socials sample must list one or more 'Platform: https://...' lines.");
      }
      break;
    }
    case "text":
      if (value.length > 500) {
        errors.push("Text sample must be at most 500 characters.");
      }
      break;
  }

  return value;
}

export function validateCatalogInput(
  input: unknown,
): ValidationResult<CatalogInput> {
  const errors: string[] = [];
  if (!isRecord(input)) {
    return { ok: false, errors: ["Catalog entry must be an object."] };
  }
  rejectUnknownKeys(
    input,
    ["kind", "slug", "title", "description", "category", "sortOrder", "definition"],
    "entry",
    errors,
  );

  const kind: CatalogKind = CATALOG_KINDS.includes(input.kind as CatalogKind)
    ? (input.kind as CatalogKind)
    : "template";
  if (!CATALOG_KINDS.includes(input.kind as CatalogKind)) {
    errors.push("Catalog kind must be template or print_kit.");
  }

  const slugRaw = asTrimmedText(input.slug, "Slug", 2, 80, errors);
  const slug = slugRaw.toLowerCase();
  if (slug && !SLUG_PATTERN.test(slug)) {
    errors.push("Slug must use lowercase letters, numbers, and single hyphens.");
  }
  const title = asTrimmedText(input.title, "Title", 2, 90, errors);
  const description = asTrimmedText(input.description, "Description", 10, 360, errors);
  const category = asTrimmedText(input.category, "Category", 2, 60, errors);
  const sortOrder = asInteger(
    input.sortOrder,
    "Sort order",
    -MAX_SORT_ORDER,
    MAX_SORT_ORDER,
    errors,
  );

  const rawDefinition = isRecord(input.definition) ? input.definition : null;
  if (!rawDefinition) {
    errors.push("Definition is required.");
  } else {
    rejectUnknownKeys(
      rawDefinition,
      [
        "schemaVersion",
        "builtInTemplateId",
        "useCase",
        "badge",
        "priority",
        "note",
        "styleId",
        "payloadType",
        "samplePayload",
        "frame",
        "requiresLogo",
        "previewSize",
        "visual",
      ],
      "definition",
      errors,
    );
  }

  const definitionValue = rawDefinition ?? {};

  if (definitionValue.schemaVersion !== undefined && definitionValue.schemaVersion !== 1) {
    errors.push("Schema version must be 1.");
  }

  let builtInTemplateId: string | null = null;
  if (definitionValue.builtInTemplateId !== null && definitionValue.builtInTemplateId !== undefined) {
    if (
      typeof definitionValue.builtInTemplateId === "string" &&
      CATALOG_TEMPLATES.some((template) => template.id === definitionValue.builtInTemplateId)
    ) {
      builtInTemplateId = definitionValue.builtInTemplateId;
    } else {
      errors.push("Built-in template mapping is not recognized.");
    }
  }

  let useCase: UseCaseId | null = null;
  if (definitionValue.useCase !== null && definitionValue.useCase !== undefined) {
    if (
      typeof definitionValue.useCase === "string" &&
      CATALOG_USE_CASES.some((candidate) => candidate.id === definitionValue.useCase)
    ) {
      useCase = definitionValue.useCase as UseCaseId;
    } else {
      errors.push("Use case is not recognized.");
    }
  }
  if (kind === "template" && !useCase) {
    errors.push("Templates require a use case.");
  }
  const rawStyleId = definitionValue.styleId;
  const styleId =
    typeof rawStyleId === "string" &&
    QR_STYLES.some((style) => style.id === rawStyleId)
      ? (rawStyleId as QRStyleId)
      : "classic";
  if (styleId !== rawStyleId) {
    errors.push("Base style is not recognized.");
  }

  const payloadType = CATALOG_PAYLOAD_TYPES.includes(
    definitionValue.payloadType as PayloadType,
  )
    ? (definitionValue.payloadType as PayloadType)
    : "url";
  if (!CATALOG_PAYLOAD_TYPES.includes(definitionValue.payloadType as PayloadType)) {
    errors.push("Payload type is not supported.");
  }
  const rawSample =
    typeof definitionValue.samplePayload === "string"
      ? definitionValue.samplePayload
      : "";
  if (typeof definitionValue.samplePayload !== "string") {
    errors.push("Sample payload is required.");
  }
  const samplePayload = validateSamplePayload(payloadType, rawSample, errors);

  const badge = asTrimmedText(definitionValue.badge, "Badge", 0, 40, errors);
  const note = asTrimmedText(definitionValue.note, "Note", 0, 260, errors);
  const priority = asBoolean(
    definitionValue.priority ?? false,
    "Priority",
    errors,
  );
  const requiresLogo = asBoolean(
    definitionValue.requiresLogo ?? false,
    "Requires logo",
    errors,
  );
  const previewSize = asInteger(
    definitionValue.previewSize ?? 560,
    "Preview size",
    MIN_PREVIEW_SIZE,
    MAX_PREVIEW_SIZE,
    errors,
  );
  const frame = validateFrame(definitionValue.frame, errors);
  const visual = validateVisual(definitionValue.visual, errors);

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      kind,
      slug,
      title,
      description,
      category,
      sortOrder,
      definition: {
        schemaVersion: 1,
        builtInTemplateId,
        useCase,
        badge,
        priority,
        note,
        styleId,
        payloadType,
        samplePayload,
        frame,
        requiresLogo,
        previewSize,
        visual,
      },
    },
  };
}

export function getDefaultVisualForStyle(styleId: QRStyleId): VisualStyle {
  return {
    ...getStylePatch(getQRStyle(styleId)),
    fill: { kind: "solid", colors: ["#141414"] },
    background: { kind: "solid", colors: ["#ffffff"] },
    artisticStyle: "none",
  };
}

export function buildCatalogSettings(
  definition: CatalogDefinition,
): StyleSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...definition.visual,
    fill: { ...definition.visual.fill, colors: [...definition.visual.fill.colors] },
    background: {
      ...definition.visual.background,
      colors: [...definition.visual.background.colors],
    },
    payloadType: definition.payloadType,
    text: definition.samplePayload,
    frame: { ...definition.frame },
    quietZone: 4,
    size: definition.previewSize,
  };
}

export function buildPublishEvidence(
  result: ScanResult,
  samplePayload: string,
  checkedAt = new Date(),
): PublishEvidenceDraft {
  return {
    schemaVersion: 1,
    renderer: "canvas",
    samplePayload: samplePayload.trim(),
    status: result.status,
    contrastRatio: result.contrastRatio,
    tests: result.tests.map((test) => ({ ...test })),
    checkedAt: checkedAt.toISOString(),
  };
}

export function validatePublishEvidence(
  input: unknown,
  definition: CatalogDefinition,
  now: Date | null = new Date(),
): ValidationResult<PublishEvidence> {
  const errors: string[] = [];
  if (!isRecord(input)) {
    return { ok: false, errors: ["ScanCheck evidence is required before publishing."] };
  }
  rejectUnknownKeys(
    input,
    [
      "schemaVersion",
      "renderer",
      "samplePayload",
      "status",
      "contrastRatio",
      "tests",
      "checkedAt",
    ],
    "evidence",
    errors,
  );

  if (input.schemaVersion !== 1) errors.push("ScanCheck evidence schema is invalid.");
  if (input.renderer !== "canvas") errors.push("ScanCheck renderer is invalid.");
  if (input.status !== "passed") {
    errors.push("ScanCheck must pass before this entry can be published.");
  }
  if (
    typeof input.samplePayload !== "string" ||
    input.samplePayload.trim() !== definition.samplePayload
  ) {
    errors.push("ScanCheck evidence does not match the current sample payload.");
  }
  const contrastRatio = asNumber(
    input.contrastRatio,
    "Contrast ratio",
    0,
    100,
    errors,
  );
  if (contrastRatio < CONTRAST_PASSED_MIN) {
    errors.push(`Contrast must be at least ${CONTRAST_PASSED_MIN}:1.`);
  }

  const testsValue = Array.isArray(input.tests) ? input.tests : [];
  if (!Array.isArray(input.tests)) {
    errors.push("ScanCheck test results are required.");
  }
  const testMap = new Map<string, boolean>();
  for (const test of testsValue) {
    if (!isRecord(test) || typeof test.name !== "string" || typeof test.ok !== "boolean") {
      errors.push("ScanCheck test results are invalid.");
      continue;
    }
    if (!REQUIRED_SCAN_TESTS.includes(test.name as (typeof REQUIRED_SCAN_TESTS)[number])) {
      errors.push(`Unexpected ScanCheck test: ${test.name}.`);
      continue;
    }
    testMap.set(test.name, test.ok);
  }
  for (const required of REQUIRED_SCAN_TESTS) {
    if (testMap.get(required) !== true) {
      errors.push(`ScanCheck test failed or missing: ${required}.`);
    }
  }

  let checkedAtDate: Date | null = null;
  if (typeof input.checkedAt !== "string") {
    errors.push("ScanCheck timestamp is required.");
  } else {
    const parsed = new Date(input.checkedAt);
    if (Number.isNaN(parsed.getTime())) {
      errors.push("ScanCheck timestamp is invalid.");
    } else {
      checkedAtDate = parsed;
    }
  }
  if (now && checkedAtDate) {
    if (now.getTime() - checkedAtDate.getTime() > EVIDENCE_MAX_AGE_MS) {
      errors.push("ScanCheck evidence is older than 24 hours. Run it again.");
    }
    if (checkedAtDate.getTime() - now.getTime() > EVIDENCE_FUTURE_SKEW_MS) {
      errors.push("ScanCheck timestamp is in the future.");
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      schemaVersion: 1,
      renderer: "canvas",
      samplePayload: definition.samplePayload,
      status: "passed",
      contrastRatio,
      tests: REQUIRED_SCAN_TESTS.map((name) => ({ name, ok: true })),
      checkedAt: checkedAtDate!.toISOString(),
    },
  };
}

export function buildVersionSnapshot(input: CatalogInput): CatalogVersionSnapshot {
  return {
    kind: input.kind,
    slug: input.slug,
    title: input.title,
    description: input.description,
    category: input.category,
    sortOrder: input.sortOrder,
    definition: input.definition,
  };
}

export function validateVersionSnapshot(
  input: unknown,
): ValidationResult<CatalogVersionSnapshot> {
  const result = validateCatalogInput(input);
  if (!result.ok) {
    return result;
  }
  return { ok: true, value: buildVersionSnapshot(result.value) };
}

export function snapshotToCatalogInput(
  snapshot: CatalogVersionSnapshot,
): CatalogInput {
  return {
    kind: snapshot.kind,
    slug: snapshot.slug,
    title: snapshot.title,
    description: snapshot.description,
    category: snapshot.category,
    sortOrder: snapshot.sortOrder,
    definition: snapshot.definition,
  };
}
