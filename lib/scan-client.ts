import {
  evaluateFillContrast,
  type FillContrastEvaluation,
} from "@/lib/contrast";
import {
  createVariantCanvas,
  getCanvasImageData,
} from "@/lib/scan-canvas";
import { evaluateScanStatus } from "@/lib/scan-evaluation";
import type {
  ScanWorkerRequest,
  ScanWorkerResponse,
} from "@/lib/scan-worker-protocol";
import type { ScanResult, StyleSettings } from "@/types";

const SCAN_WORKER_TIMEOUT_MS = 15_000;

let nextRequestId = 0;

function combineFillContrast(settings: StyleSettings): FillContrastEvaluation {
  const primary = evaluateFillContrast(settings.fill, settings.background);
  if (!settings.finderFill) {
    return primary;
  }

  const finder = evaluateFillContrast(settings.finderFill, settings.background);
  const rank = { failed: 0, risky: 1, passed: 2 } as const;

  return rank[finder.status] < rank[primary.status] ? finder : primary;
}

function imageDataToBuffer(imageData: ImageData): ArrayBuffer {
  return imageData.data.buffer as ArrayBuffer;
}

function runWorkerScan(
  request: ScanWorkerRequest,
  transfer: Transferable[],
): Promise<ScanWorkerResponse> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("../workers/scan.worker.ts", import.meta.url),
      { type: "module" },
    );

    let settled = false;

    const cleanup = () => {
      worker.terminate();
    };

    const finish = (callback: () => void) => {
      if (settled) {
        return;
      }
      settled = true;
      window.clearTimeout(timeoutId);
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      cleanup();
      callback();
    };

    const timeoutId = window.setTimeout(() => {
      finish(() => reject(new Error("ScanCheck worker timed out.")));
    }, SCAN_WORKER_TIMEOUT_MS);

    worker.onmessage = (event: MessageEvent<ScanWorkerResponse>) => {
      if (event.data.id !== request.id) {
        return;
      }
      finish(() => resolve(event.data));
    };
    worker.onerror = () => {
      finish(() => reject(new Error("ScanCheck worker failed.")));
    };
    worker.onmessageerror = () => {
      finish(() => reject(new Error("ScanCheck worker message failed.")));
    };

    worker.postMessage(request, transfer);
  });
}

async function runSyncFallback(
  canvas: HTMLCanvasElement,
  settings: StyleSettings,
): Promise<ScanResult> {
  const { runScanCheck } = await import("@/lib/scan");
  return runScanCheck(canvas, settings);
}

/**
 * Runs ScanCheck off the main thread when Web Workers are available.
 * Falls back to the synchronous decoder if worker setup or decoding fails.
 */
export async function runScanCheckAsync(
  canvas: HTMLCanvasElement,
  settings: StyleSettings,
): Promise<ScanResult> {
  if (typeof Worker === "undefined") {
    return runSyncFallback(canvas, settings);
  }

  try {
    const fullData = getCanvasImageData(canvas);
    const canvas50 = createVariantCanvas(canvas, 0.5);
    const canvas25 = createVariantCanvas(canvas, 0.25);
    const canvasBlur = createVariantCanvas(canvas, 1, "blur(1px)");

    const halfData = canvas50 ? getCanvasImageData(canvas50) : null;
    const quarterData = canvas25 ? getCanvasImageData(canvas25) : null;
    const blurData = canvasBlur ? getCanvasImageData(canvasBlur) : null;

    if (!fullData || !halfData || !quarterData || !blurData) {
      return runSyncFallback(canvas, settings);
    }

    const request: ScanWorkerRequest = {
      id: nextRequestId++,
      width: canvas.width,
      height: canvas.height,
      full: imageDataToBuffer(fullData),
      scale50: imageDataToBuffer(halfData),
      scale25: imageDataToBuffer(quarterData),
      blur: imageDataToBuffer(blurData),
    };

    const outcome = await runWorkerScan(request, [
      request.full,
      request.scale50,
      request.scale25,
      request.blur,
    ]);
    const expectedText = settings.text.trim();

    return evaluateScanStatus({
      fullDecoded: outcome.fullDecoded,
      expectedText,
      scale50Ok: outcome.scale50Decoded === expectedText,
      scale25Ok: outcome.scale25Decoded === expectedText,
      blurOk: outcome.blurDecoded === expectedText,
      contrast: combineFillContrast(settings),
      hasLogo: Boolean(settings.logo?.dataUrl),
      grain: settings.grain,
    });
  } catch {
    return runSyncFallback(canvas, settings);
  }
}
