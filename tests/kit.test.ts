import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { FRAME_COLLECTION, getFrameCollectionDesign } from "@/lib/frame-collection";
import {
  KIT_FOLDERS,
  KIT_ROOT,
  buildDocumentationFiles,
  buildIntegrationFiles,
  buildKitAssetPlan,
  buildKitManifest,
  buildKitZip,
  buildPaletteJson,
  buildPaletteSvg,
  buildPrintSheetHtml,
  frameSlug,
  kitSettingsForFrame,
} from "@/lib/kit";
import { DEFAULT_SETTINGS } from "@/lib/presets";
import type { ScanResult, StyleSettings } from "@/types";

const SETTINGS: StyleSettings = {
  ...DEFAULT_SETTINGS,
  text: "https://qora.studio/kit",
  frame: {
    kind: "koi-waves",
    label: "SCAN FOR MENU",
    labelColor: "#fffdf7",
  },
  size: 2048,
};

const SCAN: ScanResult = {
  status: "passed",
  contrastRatio: 9.2,
  tests: [{ name: "Full-size decode", ok: true }],
  notes: [],
};

describe("Kit collection", () => {
  it("plans every collection frame and every required folder", () => {
    const specs = buildKitAssetPlan(SETTINGS);
    const paths = specs.map((spec) => spec.path);

    expect(new Set(paths).size).toBe(paths.length);

    for (const folder of KIT_FOLDERS) {
      if (folder === "Backgrounds" || folder === "Documentation" || folder === "Integration-Examples" || folder === "Print-Sheets" || folder === "Styles") {
        continue;
      }
      expect(paths.some((path) => path.startsWith(`${KIT_ROOT}/${folder}/`)), folder).toBe(true);
    }

    const framePaths = specs
      .filter((spec) => spec.path.includes("/Frames/"))
      .map((spec) => spec.path);

    expect(framePaths).toHaveLength(FRAME_COLLECTION.length);
    for (const design of FRAME_COLLECTION) {
      expect(framePaths).toContain(`${KIT_ROOT}/Frames/${design.id}-2048.png`);
    }

    expect(paths).toContain(`${KIT_ROOT}/QR-Codes/qora-koi-waves-2048.png`);
    expect(paths).toContain(`${KIT_ROOT}/PNG/qora-koi-waves-1024.png`);
    expect(paths).toContain(`${KIT_ROOT}/JPG/qora-koi-waves.jpg`);
    expect(paths).toContain(`${KIT_ROOT}/SVG/qora-koi-waves.svg`);
    expect(paths).toContain(`${KIT_ROOT}/PDF/qora-koi-waves.pdf`);
  });

  it("keeps the current frame label and applies collection defaults elsewhere", () => {
    const current = kitSettingsForFrame(SETTINGS, "koi-waves", 2048);
    const other = kitSettingsForFrame(SETTINGS, "cat-dream", 2048);
    const design = getFrameCollectionDesign("cat-dream");

    expect(current.frame.label).toBe("SCAN FOR MENU");
    expect(current.frame.labelColor).toBe("#fffdf7");
    expect(other.frame.label).toBe(design?.defaultLabel);
    expect(other.frame.labelColor).toBe(design?.labelColor);
    expect(other.size).toBe(2048);
  });

  it("uses a safe slug for the no-frame option", () => {
    expect(frameSlug("none")).toBe("no-frame");
    expect(frameSlug("counter-card")).toBe("counter-card");
  });

  it("builds an actual ZIP with the supplied files", () => {
    const zipped = buildKitZip([
      {
        path: `${KIT_ROOT}/Documentation/README.md`,
        data: new TextEncoder().encode("hello kit"),
      },
    ]);
    const unzipped = unzipSync(zipped);

    expect(strFromU8(unzipped[`${KIT_ROOT}/Documentation/README.md`])).toBe("hello kit");
  });

  it("builds manifest, docs, examples, print sheets, and palette assets", () => {
    const manifest = JSON.parse(
      buildKitManifest({
        generatedAt: "2026-12-22T00:00:00.000Z",
        entries: [
          {
            path: `${KIT_ROOT}/QR-Codes/qora-koi-waves-2048.png`,
            bytes: 1234,
            format: "png",
            frame: "koi-waves",
            size: 2048,
            scan: SCAN,
          },
        ],
      }),
    ) as {
      files: { path: string; scan?: { status: string } }[];
    };

    expect(manifest.files[0].path).toBe("QR-Codes/qora-koi-waves-2048.png");
    expect(manifest.files[0].scan?.status).toBe("passed");
    expect(JSON.stringify(manifest)).not.toContain(SETTINGS.text);

    const examples = buildIntegrationFiles(SETTINGS);
    expect(examples.some((file) => file.contents.includes("qora-koi-waves-2048.png"))).toBe(true);

    const docs = buildDocumentationFiles(SETTINGS, [
      {
        path: `${KIT_ROOT}/QR-Codes/qora-koi-waves-2048.png`,
        bytes: 1234,
        scan: SCAN,
      },
    ]);
    expect(docs.some((file) => file.contents.includes("ScanCheck passed"))).toBe(true);

    const sheet = buildPrintSheetHtml({
      title: "A4 sheet",
      pageSize: "A4",
      dataUrl: "data:image/png;base64,abc",
      frameName: "Koi Waves",
    });
    expect(sheet).toContain("@page { size: A4;");
    expect(sheet).toContain("data:image/png;base64,abc");

    expect(buildPaletteSvg(FRAME_COLLECTION[0])).toContain("<svg");
    expect(JSON.parse(buildPaletteJson())).toHaveLength(FRAME_COLLECTION.length);
  });
});
