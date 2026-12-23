import { drawRenderPlan } from "@/lib/render/canvas";
import { buildCanvasPdf } from "@/lib/render/pdf";
import type { RenderPlan } from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import { runScanCheckAsync } from "@/lib/scan-client";
import type { ScanResult, StyleSettings } from "@/types";

export type StudioExportFormat = "png" | "jpg" | "svg" | "pdf";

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
  constructor(format: StudioExportFormat, notes: readonly string[]) {
    super(`${format.toUpperCase()} did not pass export ScanCheck. ${notes[0] ?? "Try stronger contrast, simpler shapes, or a smaller logo."}`);
    this.name = "ExportScanError";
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
): Promise<CheckedExportResult> {
  let canvas: HTMLCanvasElement;
  let blob: Blob | undefined;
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

  const scan = await runScanCheckAsync(canvas, settings);
  if (scan.status !== "passed" || scan.contrastRatio < 4) {
    throw new ExportScanError(format, scan.notes);
  }

  return {
    blob: blob ?? (await buildCanvasPdf(canvas)),
    scan,
  };
}

export async function buildCheckedExport(
  plan: RenderPlan,
  settings: StyleSettings,
  format: StudioExportFormat,
): Promise<Blob> {
  return (await buildCheckedExportResult(plan, settings, format)).blob;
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
