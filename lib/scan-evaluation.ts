import {
  CONTRAST_PASSED_MIN,
  CONTRAST_RISKY_MIN,
  type FillContrastEvaluation,
} from "@/lib/contrast";
import type { ScanResult } from "@/types";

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
