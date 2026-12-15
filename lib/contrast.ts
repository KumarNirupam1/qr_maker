import type { Fill } from "@/types";

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type ContrastStatus = "passed" | "risky" | "failed";

export interface FillContrastEvaluation {
  ratio: number;
  minStopRatio: number;
  isDarkOnLight: boolean;
  status: ContrastStatus;
  notes: string[];
}

export const CONTRAST_PASSED_MIN = 4.0;
export const CONTRAST_RISKY_MIN = 3.0;

/**
 * Parses a CSS hex color (#RGB, #RRGGBB, or #RRGGBBAA) into 0–255 RGB channels.
 */
export function parseHexColor(hex: string): RgbColor | null {
  const trimmed = hex.trim();
  const raw = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;

  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return {
      r: parseInt(raw[0] + raw[0], 16),
      g: parseInt(raw[1] + raw[1], 16),
      b: parseInt(raw[2] + raw[2], 16),
    };
  }

  if (/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(raw)) {
    return {
      r: parseInt(raw.slice(0, 2), 16),
      g: parseInt(raw.slice(2, 4), 16),
      b: parseInt(raw.slice(4, 6), 16),
    };
  }

  return null;
}

function toLinearChannel(channel: number): number {
  const normalized = channel / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

/**
 * Computes WCAG 2.1 relative luminance (0 = black, 1 = white) for a hex color.
 */
export function relativeLuminance(hex: string): number {
  const rgb = parseHexColor(hex);
  if (!rgb) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }

  const r = toLinearChannel(rgb.r);
  const g = toLinearChannel(rgb.g);
  const b = toLinearChannel(rgb.b);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes the WCAG contrast ratio (1:1 to 21:1) between two hex colors.
 */
export function contrastRatio(colorA: string, colorB: string): number {
  const lumA = relativeLuminance(colorA);
  const lumB = relativeLuminance(colorB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);

  return (lighter + 0.05) / (darker + 0.05);
}

function pickRepresentativeStops(fill: Fill): {
  darkest: string;
  lightest: string;
  all: string[];
} {
  const validColors = fill.colors.filter((color) => parseHexColor(color) !== null);
  const colors = validColors.length > 0 ? validColors : ["#000000"];

  let darkest = colors[0];
  let lightest = colors[0];
  let darkestLum = relativeLuminance(darkest);
  let lightestLum = darkestLum;

  for (const color of colors.slice(1)) {
    const lum = relativeLuminance(color);
    if (lum < darkestLum) {
      darkestLum = lum;
      darkest = color;
    }
    if (lum > lightestLum) {
      lightestLum = lum;
      lightest = color;
    }
  }

  return { darkest, lightest, all: colors };
}

/**
 * Evaluates foreground vs. background Fill contrast against QR-STUDIO-RULES.md:
 * - Dark foreground on light background required
 * - >= 4.0:1 eligible for Passed
 * - 3.0:1 to 3.99:1 forced to Risky
 * - < 3.0:1 (or any gradient stop < 3.0:1) forced to Failed
 */
export function evaluateFillContrast(
  foreground: Fill,
  background: Fill,
): FillContrastEvaluation {
  const fg = pickRepresentativeStops(foreground);
  const bg = pickRepresentativeStops(background);

  const fgDarkestLum = relativeLuminance(fg.darkest);
  const fgLightestLum = relativeLuminance(fg.lightest);
  const bgDarkestLum = relativeLuminance(bg.darkest);
  const bgLightestLum = relativeLuminance(bg.lightest);

  const isDarkOnLight = fgLightestLum < bgDarkestLum || fgDarkestLum < bgLightestLum;
  const ratio = contrastRatio(fg.darkest, bg.lightest);

  let minStopRatio = Infinity;
  for (const fgColor of fg.all) {
    for (const bgColor of bg.all) {
      const stopRatio = contrastRatio(fgColor, bgColor);
      if (stopRatio < minStopRatio) {
        minStopRatio = stopRatio;
      }
    }
  }

  const notes: string[] = [];
  let status: ContrastStatus = "passed";

  if (!isDarkOnLight) {
    status = "failed";
    notes.push("Use darker modules on a lighter background.");
  } else if (ratio < CONTRAST_RISKY_MIN || minStopRatio < CONTRAST_RISKY_MIN) {
    status = "failed";
    if (minStopRatio < CONTRAST_RISKY_MIN && ratio >= CONTRAST_RISKY_MIN) {
      notes.push("Make the lighter gradient color darker for reliable scanning.");
    } else {
      notes.push("Make dots darker or use a lighter background.");
    }
  } else if (ratio < CONTRAST_PASSED_MIN || minStopRatio < CONTRAST_PASSED_MIN) {
    status = "risky";
    notes.push("Contrast is borderline; darken the code color for print safety.");
  }

  return {
    ratio,
    minStopRatio,
    isDarkOnLight,
    status,
    notes,
  };
}
