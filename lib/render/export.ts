import { drawRenderPlan } from "@/lib/render/canvas";
import { buildCanvasPdf } from "@/lib/render/pdf";
import type { RenderPlan } from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import { runScanCheckAsync } from "@/lib/scan-client";
import type { ScanResult, StyleSettings } from "@/types";

export type StudioExportFormat = "png" | "jpg" | "svg" | "pdf";

export type ExportProgressStage =
  | "preparing"
  | "rendering"
  | "scanning"
  | "finalizing";

export interface CheckedExportOptions {
  onProgress?: (stage: ExportProgressStage) => void;
}

function encodeRaster(canvas: HTMLCanvasElement, format: "png" | "jpg") {
  const mime = format === "png" ? "image/png" : "image/jpeg";
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === mime) resolve(blob);
      else reject(new Error(`This browser could not create a ${format.toUpperCase()} file.`));
    }, mime, 0.96);
  });
}

async function reopenImage(blob: Blob) {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not check the exported image.");
    context.drawImage(image, 0, 0);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export class ExportScanError extends Error {
  readonly format: StudioExportFormat;
  readonly scan: ScanResult;

  constructor(format: StudioExportFormat, scan: ScanResult) {
    const reason =
      scan.notes.length > 0
        ? scan.notes.join(" ")
        : "Try stronger contrast, simpler shapes, or a smaller logo.";
    super(`${format.toUpperCase()} did not pass export ScanCheck. ${reason}`);
    this.name = "ExportScanError";
    this.format = format;
    this.scan = scan;
  }
}

export interface CheckedExportResult {
  blob: Blob;
  scan: ScanResult;
}

export async function buildCheckedExportResult(
  plan: RenderPlan,
  settings: StyleSettings,
  format: StudioExportFormat,
  options: CheckedExportOptions = {},
): Promise<CheckedExportResult> {
  const { onProgress } = options;
  let canvas: HTMLCanvasElement;
  let blob: Blob | undefined;
  onProgress?.("preparing");
  onProgress?.("rendering");
  if (format === "svg") {
    blob = new Blob([buildSvgMarkup(plan)], { type: "image/svg+xml;charset=utf-8" });
    canvas = await reopenImage(blob);
  } else {
    canvas = document.createElement("canvas");
    await drawRenderPlan(canvas, plan);
    if (format !== "pdf") {
      blob = await encodeRaster(canvas, format);
      canvas = await reopenImage(blob);
    }
  }

  onProgress?.("scanning");
  const scan = await runScanCheckAsync(canvas, settings);
  if (scan.status !== "passed" || scan.contrastRatio < 4) {
    throw new ExportScanError(format, scan);
  }

  onProgress?.("finalizing");
  return {
    blob: blob ?? (await buildCanvasPdf(canvas)),
    scan,
  };
}

export async function buildCheckedExport(
  plan: RenderPlan,
  settings: StyleSettings,
  format: StudioExportFormat,
  options: CheckedExportOptions = {},
): Promise<Blob> {
  return (await buildCheckedExportResult(plan, settings, format, options)).blob;
}

export function downloadExport(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
