import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_SETTINGS } from "@/lib/presets";
import type { RenderPlan } from "@/lib/render/plan";
import type { ScanResult } from "@/types";

vi.mock("@/lib/render/canvas", () => ({
  drawRenderPlan: vi.fn(async () => {}),
}));
vi.mock("@/lib/render/pdf", () => ({
  buildCanvasPdf: vi.fn(async () => new Blob(["pdf"], { type: "application/pdf" })),
}));
vi.mock("@/lib/render/svg", () => ({
  buildSvgMarkup: vi.fn(() => "<svg/>"),
}));
vi.mock("@/lib/scan-client", () => ({
  runScanCheckAsync: vi.fn(),
}));

import { drawRenderPlan } from "@/lib/render/canvas";
import { buildCanvasPdf } from "@/lib/render/pdf";
import { buildSvgMarkup } from "@/lib/render/svg";
import { runScanCheckAsync } from "@/lib/scan-client";
import {
  buildCheckedExport,
  buildCheckedExportResult,
  downloadExport,
  ExportScanError,
  type StudioExportFormat,
} from "@/lib/render/export";

const drawPlan = vi.mocked(drawRenderPlan);
const buildPdf = vi.mocked(buildCanvasPdf);
const buildSvg = vi.mocked(buildSvgMarkup);
const runScan = vi.mocked(runScanCheckAsync);

class FakeImage {
  src = "";
  naturalWidth = 32;
  naturalHeight = 32;
  decode = vi.fn(async () => {});
}

class FakeCanvas {
  width = 0;
  height = 0;
  blobType = "image/png";
  blob: Blob | null = null;
  drawImage = vi.fn();
  toBlob = vi.fn(
    (callback: BlobCallback, type?: string) => {
      callback(this.blob ?? new Blob(["image"], { type: type ?? this.blobType }));
    },
  );

  getContext() {
    return { drawImage: this.drawImage };
  }
}

function passedResult(contrastRatio = 8): ScanResult {
  return {
    status: "passed",
    tests: [{ name: "full", ok: true }],
    contrastRatio,
    notes: [],
  };
}

const plan = {
  width: 64,
  height: 64,
} as RenderPlan;

let canvases: FakeCanvas[];
let anchors: FakeAnchor[];

class FakeAnchor {
  href = "";
  download = "";
  clicked = false;
  removed = false;
  click() {
    this.clicked = true;
  }
  remove() {
    this.removed = true;
  }
}

beforeEach(() => {
  canvases = [];
  anchors = [];
  drawPlan.mockClear();
  buildPdf.mockClear();
  buildSvg.mockClear();
  runScan.mockReset();
  runScan.mockResolvedValue(passedResult());
  vi.stubGlobal("Image", FakeImage);
  vi.stubGlobal("document", {
    createElement(tag: string) {
      if (tag === "canvas") {
        const canvas = new FakeCanvas();
        canvases.push(canvas);
        return canvas;
      }
      const anchor = new FakeAnchor();
      anchors.push(anchor);
      return anchor;
    },
    body: {
      appendChild: vi.fn(),
    },
  });
  vi.stubGlobal("window", {
    setTimeout: vi.fn((callback: () => void) => {
      callback();
      return 1;
    }),
  });
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("checked exports", () => {
  it("encodes and reopens PNG bytes before accepting them", async () => {
    const blob = await buildCheckedExport(plan, DEFAULT_SETTINGS, "png");

    expect(blob.type).toBe("image/png");
    expect(drawPlan).toHaveBeenCalledTimes(1);
    expect(canvases).toHaveLength(2);
    expect(canvases[0].toBlob).toHaveBeenCalledWith(
      expect.any(Function),
      "image/png",
      0.96,
    );
    expect(canvases[1].drawImage).toHaveBeenCalledTimes(1);
    expect(runScan).toHaveBeenCalledWith(canvases[1], DEFAULT_SETTINGS);
    expect(buildPdf).not.toHaveBeenCalled();
  });

  it("uses JPEG encoding for JPG and rejects failed scan results", async () => {
    runScan.mockResolvedValue({
      status: "risky",
      tests: [{ name: "full", ok: false }],
      contrastRatio: 7,
      notes: ["Blur test failed."],
    });

    await expect(
      buildCheckedExport(plan, DEFAULT_SETTINGS, "jpg"),
    ).rejects.toMatchObject({
      name: "ExportScanError",
      format: "jpg",
      message: expect.stringContaining("Blur test failed."),
      scan: expect.objectContaining({
        status: "risky",
        notes: ["Blur test failed."],
      }),
    });
    expect(canvases[0].toBlob).toHaveBeenCalledWith(
      expect.any(Function),
      "image/jpeg",
      0.96,
    );
  });

  it("rejects a passed result when contrast is below 4:1", async () => {
    runScan.mockResolvedValue(passedResult(3.9));

    await expect(
      buildCheckedExport(plan, DEFAULT_SETTINGS, "png"),
    ).rejects.toBeInstanceOf(ExportScanError);
  });

  it("rasterizes SVG and validates the reopened image", async () => {
    const blob = await buildCheckedExport(plan, DEFAULT_SETTINGS, "svg");

    expect(buildSvg).toHaveBeenCalledWith(plan);
    expect(blob.type).toBe("image/svg+xml;charset=utf-8");
    expect(drawPlan).not.toHaveBeenCalled();
    expect(runScan).toHaveBeenCalledWith(canvases[0], DEFAULT_SETTINGS);
  });

  it("validates the PDF canvas and returns the lossless PDF blob", async () => {
    const blob = await buildCheckedExport(plan, DEFAULT_SETTINGS, "pdf");

    expect(blob.type).toBe("application/pdf");
    expect(canvases).toHaveLength(1);
    expect(canvases[0].toBlob).not.toHaveBeenCalled();
    expect(runScan).toHaveBeenCalledWith(canvases[0], DEFAULT_SETTINGS);
    expect(buildPdf).toHaveBeenCalledWith(canvases[0]);
  });

  it.each(["png", "jpg", "svg", "pdf"] as const)(
    "reports automatic export progress and returns the scan for %s",
    async (format: StudioExportFormat) => {
      const stages: string[] = [];
      const result = await buildCheckedExportResult(
        plan,
        DEFAULT_SETTINGS,
        format,
        { onProgress: (stage) => stages.push(stage) },
      );

      expect(stages).toEqual([
        "preparing",
        "rendering",
        "scanning",
        "finalizing",
      ]);
      expect(result.scan.status).toBe("passed");
    },
  );

  it("stops after the scan stage and exposes the failure reasons", async () => {
    runScan.mockResolvedValue({
      status: "failed",
      tests: [{ name: "Full-size decode", ok: false }],
      contrastRatio: 3.2,
      notes: ["The exported image could not be decoded.", "Contrast is too low."],
    });
    const stages: string[] = [];

    await expect(
      buildCheckedExportResult(plan, DEFAULT_SETTINGS, "pdf", {
        onProgress: (stage) => stages.push(stage),
      }),
    ).rejects.toMatchObject({
      name: "ExportScanError",
      format: "pdf",
      scan: {
        status: "failed",
        notes: [
          "The exported image could not be decoded.",
          "Contrast is too low.",
        ],
      },
    });
    expect(stages).toEqual(["preparing", "rendering", "scanning"]);
    expect(buildPdf).not.toHaveBeenCalled();
  });

  it("surfaces browser encode failures", async () => {
    const original = FakeCanvas.prototype.toBlob;
    try {
      document.createElement = ((tag: string) => {
        const canvas = new FakeCanvas();
        canvas.toBlob = vi.fn((callback: BlobCallback) => callback(null));
        if (tag === "canvas") {
          canvases.push(canvas);
          return canvas;
        }
        return new FakeAnchor();
      }) as typeof document.createElement;

      await expect(
        buildCheckedExport(plan, DEFAULT_SETTINGS, "png"),
      ).rejects.toThrow("This browser could not create a PNG file.");
    } finally {
      FakeCanvas.prototype.toBlob = original;
    }
  });

  it("downloads a blob through a temporary link and revokes its URL", () => {
    const blob = new Blob(["file"], { type: "image/png" });
    downloadExport(blob, "qora.png");

    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
    expect(anchors[0]).toMatchObject({
      href: "blob:test",
      download: "qora.png",
      clicked: true,
      removed: true,
    });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });
});
