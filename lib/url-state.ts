import { DEFAULT_SETTINGS } from "@/lib/presets";
import type {
  Fill,
  FinderShape,
  FrameOptions,
  ModuleShape,
  PayloadType,
  StyleSettings,
} from "@/types";

const PAYLOAD_TYPES: readonly PayloadType[] = [
  "url",
  "text",
  "wifi",
  "upi",
  "email",
  "phone",
  "vcard",
];

const MODULE_SHAPES: readonly ModuleShape[] = [
  "square",
  "rounded",
  "dot",
  "halftone",
  "pixel",
  "hatch",
];

const FINDER_SHAPES: readonly FinderShape[] = ["square", "rounded", "circle"];

const FRAME_KINDS: readonly FrameOptions["kind"][] = [
  "none",
  "card",
  "ticket",
  "stamp",
];

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
const MAX_SHARED_TEXT_LENGTH = 1500;
const MAX_FRAME_LABEL_LENGTH = 60;
const MIN_SHARED_SIZE = 256;
const MAX_SHARED_SIZE = 4096;
const MIN_SHARED_QUIET_ZONE = 4;
const MAX_SHARED_QUIET_ZONE = 16;

const SETTING_KEYS = [
  "v",
  "type",
  "text",
  "shape",
  "finder",
  "fill",
  "finderFill",
  "bg",
  "grain",
  "halftone",
  "quiet",
  "size",
  "frame",
  "label",
  "labelColor",
] as const;

function isValidHexColor(value: string): boolean {
  return HEX_COLOR_REGEX.test(value);
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatRatio(value: number): string {
  return String(Math.round(clampNumber(value, 0, 1) * 100) / 100);
}

function serializeFill(fill: Fill): string {
  const colors = fill.colors.filter(isValidHexColor);
  const safeColors = colors.length > 0 ? colors : ["#141414"];

  if (fill.kind === "solid" || safeColors.length < 2) {
    return `solid|${safeColors[0]}`;
  }

  return `gradient|${safeColors.join(",")}|${Math.round(fill.angle ?? 45)}`;
}

function parseFill(raw: string | null, fallback: Fill): Fill {
  if (!raw) {
    return fallback;
  }

  const [kind, colorList, angleRaw] = raw.split("|");
  if (kind !== "solid" && kind !== "gradient") {
    return fallback;
  }

  const colors = (colorList ?? "")
    .split(",")
    .map((color) => color.trim())
    .filter(isValidHexColor);

  if (colors.length === 0) {
    return fallback;
  }

  if (kind === "solid") {
    return { kind: "solid", colors: [colors[0]] };
  }

  if (colors.length < 2) {
    return fallback;
  }

  const angleValue = Number(angleRaw);
  const angle =
    Number.isFinite(angleValue) && angleValue >= 0 && angleValue <= 360
      ? angleValue
      : (fallback.angle ?? 45);

  return { kind: "gradient", colors: colors.slice(0, 3), angle };
}

function parseRatio(raw: string | null, fallback: number): number {
  if (raw === null) {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return clampNumber(value, 0, 1);
}

function parseFrame(params: URLSearchParams, fallback: FrameOptions): FrameOptions {
  if (!params.has("frame")) {
    return fallback;
  }

  const kindRaw = params.get("frame");
  if (!FRAME_KINDS.includes(kindRaw as FrameOptions["kind"])) {
    return fallback;
  }

  const kind = kindRaw as FrameOptions["kind"];
  if (kind === "none") {
    return { kind: "none" };
  }

  const frame: FrameOptions = { kind };
  const label = params.get("label");
  if (label !== null) {
    frame.label = label.slice(0, MAX_FRAME_LABEL_LENGTH);
  }

  const labelColor = params.get("labelColor");
  if (labelColor && isValidHexColor(labelColor)) {
    frame.labelColor = labelColor;
  }

  return frame;
}

export interface ParsedUrlState {
  settings: StyleSettings;
  found: boolean;
}

export function serializeSettingsToSearch(settings: StyleSettings): string {
  const params = new URLSearchParams();

  params.set("v", "1");
  params.set("type", settings.payloadType);
  params.set("text", settings.text.slice(0, MAX_SHARED_TEXT_LENGTH));
  params.set("shape", settings.moduleShape);
  params.set("finder", settings.finderShape);
  params.set("fill", serializeFill(settings.fill));

  if (settings.finderFill) {
    params.set("finderFill", serializeFill(settings.finderFill));
  }

  params.set("bg", serializeFill(settings.background));
  params.set("grain", formatRatio(settings.grain));
  params.set("halftone", formatRatio(settings.halftoneStrength));
  params.set(
    "quiet",
    String(
      clampNumber(
        Math.round(settings.quietZone),
        MIN_SHARED_QUIET_ZONE,
        MAX_SHARED_QUIET_ZONE,
      ),
    ),
  );
  params.set(
    "size",
    String(
      clampNumber(
        Math.round(settings.size),
        MIN_SHARED_SIZE,
        MAX_SHARED_SIZE,
      ),
    ),
  );

  if (settings.frame.kind !== "none") {
    params.set("frame", settings.frame.kind);
    const label = settings.frame.label?.trim();
    if (label) {
      params.set("label", label.slice(0, MAX_FRAME_LABEL_LENGTH));
    }
    const labelColor = settings.frame.labelColor?.trim();
    if (labelColor && isValidHexColor(labelColor)) {
      params.set("labelColor", labelColor);
    }
  }

  return params.toString();
}

export function parseSettingsFromSearch(
  search: string,
  base: StyleSettings = DEFAULT_SETTINGS,
): ParsedUrlState {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const found = SETTING_KEYS.some((key) => params.has(key));

  if (!found) {
    return { settings: base, found: false };
  }

  const payloadTypeRaw = params.get("type");
  const payloadType = PAYLOAD_TYPES.includes(payloadTypeRaw as PayloadType)
    ? (payloadTypeRaw as PayloadType)
    : base.payloadType;

  const moduleShapeRaw = params.get("shape");
  const moduleShape = MODULE_SHAPES.includes(moduleShapeRaw as ModuleShape)
    ? (moduleShapeRaw as ModuleShape)
    : base.moduleShape;

  const finderShapeRaw = params.get("finder");
  const finderShape = FINDER_SHAPES.includes(finderShapeRaw as FinderShape)
    ? (finderShapeRaw as FinderShape)
    : base.finderShape;

  const textRaw = params.get("text");
  const text = textRaw !== null ? textRaw.slice(0, MAX_SHARED_TEXT_LENGTH) : base.text;

  const quietRaw = Number(params.get("quiet"));
  const quietZone =
    params.has("quiet") && Number.isFinite(quietRaw)
      ? clampNumber(
          Math.round(quietRaw),
          MIN_SHARED_QUIET_ZONE,
          MAX_SHARED_QUIET_ZONE,
        )
      : base.quietZone;

  const sizeRaw = Number(params.get("size"));
  const size =
    params.has("size") && Number.isFinite(sizeRaw)
      ? clampNumber(Math.round(sizeRaw), MIN_SHARED_SIZE, MAX_SHARED_SIZE)
      : base.size;

  const finderFillRaw = params.get("finderFill");
  const finderFill = finderFillRaw
    ? parseFill(finderFillRaw, base.finderFill ?? base.fill)
    : base.finderFill;

  const settings: StyleSettings = {
    payloadType,
    text,
    moduleShape,
    finderShape,
    fill: parseFill(params.get("fill"), base.fill),
    background: parseFill(params.get("bg"), base.background),
    grain: parseRatio(params.get("grain"), base.grain),
    halftoneStrength: parseRatio(
      params.get("halftone"),
      base.halftoneStrength,
    ),
    frame: parseFrame(params, base.frame),
    quietZone,
    size,
    ...(finderFill ? { finderFill } : {}),
  };

  return { settings, found: true };
}
