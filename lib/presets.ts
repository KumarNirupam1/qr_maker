import type {
  ArtisticStyle,
  Fill,
  FinderShape,
  ModuleShape,
  StyleSettings,
} from "@/types";

export type QRStyleId = "classic" | "rounded" | "thin" | "smooth" | "circles";

export type ArtisticStyleId = Exclude<ArtisticStyle, "none">;

export interface QRStyleDefinition {
  id: QRStyleId;
  name: string;
  description: string;
  moduleShape: ModuleShape;
  finderShape: FinderShape;
}

export interface ArtisticStyleDefinition {
  id: ArtisticStyleId;
  name: string;
  description: string;
}

export const QR_STYLES: readonly QRStyleDefinition[] = [
  {
    id: "classic",
    name: "Classic",
    description: "Crisp square modules and finders.",
    moduleShape: "square",
    finderShape: "square",
  },
  {
    id: "rounded",
    name: "Rounded",
    description: "Soft rounded modules with rounded finders.",
    moduleShape: "rounded",
    finderShape: "rounded",
  },
  {
    id: "thin",
    name: "Thin",
    description: "Light inset modules and fine finder rings.",
    moduleShape: "thin",
    finderShape: "thin",
  },
  {
    id: "smooth",
    name: "Smooth",
    description: "Flowing connected modules with soft finders.",
    moduleShape: "smooth",
    finderShape: "rounded",
  },
  {
    id: "circles",
    name: "Circles",
    description: "Round dot modules with circular finders.",
    moduleShape: "dot",
    finderShape: "circle",
  },
] as const;

export const ARTISTIC_STYLES: readonly ArtisticStyleDefinition[] = [
  {
    id: "circuit",
    name: "Circuit trace",
    description: "Nodes joined by clean PCB traces.",
  },
  {
    id: "ink",
    name: "Ink brush",
    description: "Procedural calligraphic brush strokes.",
  },
  {
    id: "mosaic",
    name: "Geometric mosaic",
    description: "Faceted triangular mosaic tiles.",
  },
] as const;

export const DEFAULT_SETTINGS: StyleSettings = {
  payloadType: "url",
  text: "https://example.com",
  moduleShape: "square",
  finderShape: "square",
  fill: { kind: "solid", colors: ["#141414"] },
  background: { kind: "solid", colors: ["#ffffff"] },
  grain: 0,
  halftoneStrength: 0,
  artisticStyle: "none",
  frame: { kind: "none" },
  quietZone: 4,
  size: 1024,
};

export function getQRStyle(styleId: QRStyleId): QRStyleDefinition {
  return QR_STYLES.find((style) => style.id === styleId) ?? QR_STYLES[0];
}

export function getStylePatch(
  style: QRStyleDefinition | QRStyleId,
): Pick<StyleSettings, "moduleShape" | "finderShape"> {
  const definition = typeof style === "string" ? getQRStyle(style) : style;
  return {
    moduleShape: definition.moduleShape,
    finderShape: definition.finderShape,
  };
}

export function getStyleIdForSettings(
  moduleShape: ModuleShape,
  finderShape: FinderShape,
): QRStyleId | null {
  const match = QR_STYLES.find(
    (style) =>
      style.moduleShape === moduleShape && style.finderShape === finderShape,
  );
  return match?.id ?? null;
}

export function getArtisticStyle(id: ArtisticStyleId): ArtisticStyleDefinition {
  return (
    ARTISTIC_STYLES.find((style) => style.id === id) ?? ARTISTIC_STYLES[0]
  );
}

export function getArtisticStylePatch(
  styleId: ArtisticStyle,
): Pick<StyleSettings, "artisticStyle"> {
  return { artisticStyle: styleId };
}

export function isArtisticStyleId(value: unknown): value is ArtisticStyleId {
  return (
    value === "circuit" || value === "ink" || value === "mosaic"
  );
}

export function isArtisticStyle(value: unknown): value is ArtisticStyle {
  return value === "none" || isArtisticStyleId(value);
}

export function isFillSolid(fill: Fill): boolean {
  return fill.kind === "solid" || fill.colors.length < 2;
}
