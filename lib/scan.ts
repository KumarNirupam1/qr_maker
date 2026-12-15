import jsQR from "jsqr";

import {
  CONTRAST_PASSED_MIN,
  CONTRAST_RISKY_MIN,
  evaluateFillContrast,
  type FillContrastEvaluation,
} from "@/lib/contrast";
import type { ScanResult, StyleSettings } from "@/types";

export interface DecodeCheckOutput {
  decodedText: string | null;
  ok: boolean;
}

export interface ScanEvaluationInput {
  fullDecoded: string | null;
  expectedText: string;
  scale50Ok: boolean;
  scale25Ok: boolean;
  blurOk: boolean;
  contrast: FillContrastEvaluation;
  hasLogo?: boolean;
  grain?: number;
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

/**
 * Combines multi-pass jsQR results and contrast evaluation into a strict ScanResult.
 */
export function evaluateScanStatus(input: ScanEvaluationInput): ScanResult {
  const fullOk = input.fullDecoded !== null;
  const fullMatches = fullOk && input.fullDecoded === input.expectedText;
  const contrastPassed =
    input.contrast.isDarkOnLight &&
    input.contrast.ratio >= CONTRAST_PASSED_MIN &&
    input.contrast.minStopRatio >= CONTRAST_PASSED_MIN;
  const contrastMinimumMet =
    input.contrast.isDarkOnLight &&
    input.contrast.ratio >= CONTRAST_RISKY_MIN &&
    input.contrast.minStopRatio >= CONTRAST_RISKY_MIN;

  const notes: string[] = [...input.contrast.notes];
  let status: ScanResult["status"] = "passed";

  if (!fullOk || !fullMatches || !contrastMinimumMet) {
    status = "failed";

    if (!fullOk) {
      notes.push(
        input.hasLogo
          ? "Could not decode the QR code. Reduce logo size or simplify styling."
          : "Could not decode the QR code. Increase contrast or simplify styling.",
      );
    } else if (!fullMatches) {
      notes.push("Decoded content did not match your input text.");
    }

    if ((input.grain ?? 0) > 0.3) {
      notes.push("Reduce texture grain to improve edge clarity.");
    }
  } else if (
    !input.scale50Ok ||
    !input.scale25Ok ||
    !input.blurOk ||
    !contrastPassed
  ) {
    status = "risky";

    if (!input.scale25Ok || !input.scale50Ok) {
      notes.push(
        input.hasLogo
          ? "Hard to read at smaller sizes. Try a smaller logo or higher contrast."
          : "Hard to read at smaller sizes. Print larger or use darker modules.",
      );
    }

    if (!input.blurOk) {
      notes.push(
        "Soft focus reduced readability. Avoid heavy dot thinning on glossy stock.",
      );
    }
  }

  const uniqueNotes = Array.from(new Set(notes));

  return {
    status,
    contrastRatio: Number(input.contrast.ratio.toFixed(2)),
    tests: [
      { name: "Full-size decode", ok: fullOk },
      { name: "Exact content match", ok: fullMatches },
      { name: "50% scale decode", ok: input.scale50Ok },
      { name: "25% scale decode", ok: input.scale25Ok },
      { name: "1px blur decode", ok: input.blurOk },
      { name: "Contrast >= 4:1", ok: contrastPassed },
    ],
    notes: uniqueNotes,
  };
}

function decodeCanvasRegion(canvas: HTMLCanvasElement): string | null {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || canvas.width <= 0 || canvas.height <= 0) {
    return null;
  }

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  return decodeRgbaBuffer(imageData.data, canvas.width, canvas.height);
}

function createVariantCanvas(
  source: HTMLCanvasElement,
  scale: number,
  filter?: string,
): HTMLCanvasElement | null {
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;

  const context = offscreen.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return null;
  }

  context.imageSmoothingEnabled = true;
  if (filter && "filter" in context) {
    context.filter = filter;
  }
  context.drawImage(source, 0, 0, width, height);

  return offscreen;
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
