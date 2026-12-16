import jsQR from "jsqr";

import {
  evaluateFillContrast,
  type FillContrastEvaluation,
} from "@/lib/contrast";
import {
  createVariantCanvas,
  getCanvasImageData,
} from "@/lib/scan-canvas";
import { evaluateScanStatus } from "@/lib/scan-evaluation";
import type { ScanResult, StyleSettings } from "@/types";

export { evaluateScanStatus } from "@/lib/scan-evaluation";
export type { ScanEvaluationInput } from "@/lib/scan-evaluation";

export interface DecodeCheckOutput {
  decodedText: string | null;
  ok: boolean;
}

/**
 * Decodes an RGBA pixel buffer using jsQR without color inversion.
 */
export function decodeRgbaBuffer(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): string | null {
  if (width <= 0 || height <= 0) {
    return null;
  }

  const result = jsQR(data, width, height, {
    inversionAttempts: "dontInvert",
  });

  return result ? result.data : null;
}

function decodeCanvasRegion(canvas: HTMLCanvasElement): string | null {
  const imageData = getCanvasImageData(canvas);
  if (!imageData) {
    return null;
  }

  return decodeRgbaBuffer(imageData.data, canvas.width, canvas.height);
}

function combineFillContrast(settings: StyleSettings): FillContrastEvaluation {
  const primary = evaluateFillContrast(settings.fill, settings.background);
  if (!settings.finderFill) {
    return primary;
  }

  const finder = evaluateFillContrast(settings.finderFill, settings.background);
  const rank = { failed: 0, risky: 1, passed: 2 } as const;

  return rank[finder.status] < rank[primary.status] ? finder : primary;
}

/**
 * Runs the full multi-pass ScanCheck on a rendered preview canvas.
 */
export function runScanCheck(
  canvas: HTMLCanvasElement,
  settings: StyleSettings,
): ScanResult {
  const expectedText = settings.text.trim();
  const contrast = combineFillContrast(settings);

  const fullDecoded = decodeCanvasRegion(canvas);

  const canvas50 = createVariantCanvas(canvas, 0.5);
  const decoded50 = canvas50 ? decodeCanvasRegion(canvas50) : null;

  const canvas25 = createVariantCanvas(canvas, 0.25);
  const decoded25 = canvas25 ? decodeCanvasRegion(canvas25) : null;

  const canvasBlur = createVariantCanvas(canvas, 1, "blur(1px)");
  const decodedBlur = canvasBlur ? decodeCanvasRegion(canvasBlur) : null;

  return evaluateScanStatus({
    fullDecoded,
    expectedText,
    scale50Ok: decoded50 === expectedText,
    scale25Ok: decoded25 === expectedText,
    blurOk: decodedBlur === expectedText,
    contrast,
    hasLogo: Boolean(settings.logo?.dataUrl),
    grain: settings.grain,
  });
}
