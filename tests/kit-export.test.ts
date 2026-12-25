import { strFromU8, unzipSync } from "fflate";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/render/export", () => ({
  buildCheckedExportResult: vi.fn<
    (
      plan: unknown,
      settings: unknown,
      format: "png" | "jpg" | "svg" | "pdf",
    ) => Promise<{
      blob: Blob;
      scan: {
        status: "passed";
        contrastRatio: number;
        tests: { name: string; ok: boolean }[];
        notes: string[];
      };
    }>
  >(async (_plan, _settings, format) => ({
    blob: new Blob([`generated-${format}`], {
      type: "application/octet-stream",
    }),
    scan: {
      status: "passed",
      contrastRatio: 9.2,
      tests: [{ name: "Full-size decode", ok: true }],
      notes: [],
    },
  })),
}));

import { buildCheckedExportResult } from "@/lib/render/export";
import { KIT_ROOT } from "@/lib/kit";
import { DEFAULT_SETTINGS, QR_STYLES } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { buildKitArchive } from "@/lib/render/kit-export";
import type { StyleSettings } from "@/types";

class FakeFileReader {
  result: string | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  readAsDataURL(blob: Blob): void {
    void blob;
    this.result = "data:image/png;base64,Z2VuZXJhdGVkLXBuZw==";
    this.onload?.();
  }
}

const SETTINGS: StyleSettings = {
  ...DEFAULT_SETTINGS,
  text: "https://qora.studio/kit",
  frame: { kind: "koi-waves" },
  size: 2048,
};

const checkedExport = vi.mocked(buildCheckedExportResult);

describe("Kit archive generation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("builds a complete browser-generated ZIP from the render pipeline", async () => {
    vi.stubGlobal("FileReader", FakeFileReader);

    const progress: string[] = [];
    const result = await buildKitArchive({
      qr: createQrCode(SETTINGS.text),
      settings: SETTINGS,
      onProgress: (event) => {
        progress.push(`${event.completed}/${event.total}:${event.label}`);
      },
    });
    const unzipped = unzipSync(new Uint8Array(await result.blob.arrayBuffer()));
    const paths = Object.keys(unzipped);

    expect(result.blob.type).toBe("application/zip");
    expect(result.fileCount).toBe(paths.length);
    expect(progress[0]).toMatch(/^1\/\d+:/);
    expect(progress.at(-1)).toMatch(/^(\d+)\/\1:Packaging ZIP$/);

    for (const path of [
      `${KIT_ROOT}/manifest.json`,
      `${KIT_ROOT}/QR-Codes/qora-koi-waves-1024.png`,
      `${KIT_ROOT}/QR-Codes/qora-koi-waves-2048.png`,
      `${KIT_ROOT}/QR-Codes/qora-koi-waves.jpg`,
      `${KIT_ROOT}/QR-Codes/qora-koi-waves.svg`,
      `${KIT_ROOT}/QR-Codes/qora-koi-waves.pdf`,
      `${KIT_ROOT}/PNG/qora-koi-waves-1024.png`,
      `${KIT_ROOT}/JPG/qora-koi-waves.jpg`,
      `${KIT_ROOT}/SVG/qora-koi-waves.svg`,
      `${KIT_ROOT}/PDF/qora-koi-waves.pdf`,
      `${KIT_ROOT}/Frames/cat-dream-2048.png`,
      `${KIT_ROOT}/Frames/cat-dream.svg`,
      `${KIT_ROOT}/Frames/great-wave-2048.png`,
      `${KIT_ROOT}/Print-Sheets/qora-a4-print-sheet.html`,
      `${KIT_ROOT}/Print-Sheets/qora-letter-print-sheet.html`,
      `${KIT_ROOT}/Integration-Examples/index.html`,
      `${KIT_ROOT}/Integration-Examples/qr-component.jsx`,
      `${KIT_ROOT}/Backgrounds/cat-dream-palette.svg`,
      `${KIT_ROOT}/Styles/styles.json`,
      `${KIT_ROOT}/Styles/classic-2048.png`,
      `${KIT_ROOT}/Styles/circles-2048.png`,
      `${KIT_ROOT}/Documentation/README.md`,
      `${KIT_ROOT}/Documentation/scan-check-report.json`,
    ]) {
      expect(paths, path).toContain(path);
    }

    expect(
      paths.filter((path) => /\/Frames\/[a-z-]+-2048\.png$/.test(path)),
    ).toHaveLength(17);
    expect(
      paths.filter((path) => /\/Frames\/[a-z-]+\.svg$/.test(path)),
    ).toHaveLength(17);
    expect(
      paths.filter((path) => /\/Styles\/[a-z-]+-2048\.png$/.test(path)),
    ).toHaveLength(QR_STYLES.length);

    const manifest = JSON.parse(
      strFromU8(unzipped[`${KIT_ROOT}/manifest.json`]),
    ) as {
      files: {
        path: string;
        scan?: { status: string; contrastRatio: number };
      }[];
    };
    expect(manifest.files.length).toBeGreaterThan(60);
    expect(manifest.files.some((file) => file.path === "QR-Codes/qora-koi-waves-2048.png")).toBe(true);
    expect(manifest.files.some((file) => file.path === "Styles/styles.json")).toBe(true);
    for (const path of [
      "Print-Sheets/qora-a4-print-sheet.html",
      "Print-Sheets/qora-letter-print-sheet.html",
    ]) {
      expect(manifest.files.find((file) => file.path === path)?.scan).toMatchObject({
        status: "passed",
        contrastRatio: 9.2,
      });
    }

    expect(
      new Set(checkedExport.mock.calls.map((call) => call[2])),
    ).toEqual(new Set(["png", "jpg", "svg", "pdf"]));

    const sheet = strFromU8(
      unzipped[`${KIT_ROOT}/Print-Sheets/qora-a4-print-sheet.html`],
    );
    expect(sheet).toContain("@page { size: A4;");
    expect(sheet).toContain("data:image/png;base64,");

    const report = JSON.parse(
      strFromU8(unzipped[`${KIT_ROOT}/Documentation/scan-check-report.json`]),
    ) as { checks: { status: string; path: string }[] };
    expect(report.checks.length).toBe(51);
    expect(report.checks.every((check) => check.status === "passed")).toBe(true);
    expect(
      report.checks.some(
        (check) => check.path === "Print-Sheets/qora-a4-print-sheet.html",
      ),
    ).toBe(true);

    vi.unstubAllGlobals();
  });

  it("stops building the ZIP when any exported asset fails ScanCheck", async () => {
    vi.stubGlobal("FileReader", FakeFileReader);
    checkedExport.mockRejectedValueOnce(new Error("ScanCheck failed."));

    await expect(
      buildKitArchive({
        qr: createQrCode(SETTINGS.text),
        settings: SETTINGS,
      }),
    ).rejects.toThrow("ScanCheck failed.");
    expect(checkedExport).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
  });
});
