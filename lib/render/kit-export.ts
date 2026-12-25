import type { QRCode } from "qrcode";

import { FRAME_COLLECTION } from "@/lib/frame-collection";
import { QR_STYLES, getStylePatch } from "@/lib/presets";
import {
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
  getKitFrameName,
  kitSettingsForFrame,
  type KitArchiveFile,
  type KitManifestEntry,
} from "@/lib/kit";
import { buildCheckedExportResult } from "@/lib/render/export";
import { buildRenderPlan } from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import type { ScanResult, StyleSettings } from "@/types";

export interface KitProgress {
  completed: number;
  total: number;
  label: string;
}

export interface KitArchiveResult {
  blob: Blob;
  fileCount: number;
}

export interface BuildKitArchiveInput {
  qr: QRCode;
  settings: StyleSettings;
  onProgress?: (progress: KitProgress) => void;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

function settingsDigest(settings: StyleSettings): string {
  return JSON.stringify({
    fill: settings.fill,
    background: settings.background,
    moduleShape: settings.moduleShape,
    finderShape: settings.finderShape,
    artisticStyle: settings.artisticStyle,
    logo: settings.logo ?? null,
  });
}

function textBytes(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function bytesToDataUrl(bytes: Uint8Array, mime: string): Promise<string> {
  const blob = new Blob([toArrayBuffer(bytes)], { type: mime });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not prepare the print sheet."));
    reader.readAsDataURL(blob);
  });
}

export async function buildKitArchive({
  qr,
  settings,
  onProgress,
}: BuildKitArchiveInput): Promise<KitArchiveResult> {
  const specs = buildKitAssetPlan(settings);
  const files = new Map<string, Uint8Array>();
  const entries: KitManifestEntry[] = [];
  const cache = new Map<
    string,
    { data: Uint8Array; plan: ReturnType<typeof buildRenderPlan>; scan: ScanResult }
  >();
  const total = specs.length + 1;

  for (let index = 0; index < specs.length; index += 1) {
    const spec = specs[index];
    const frameSettings = kitSettingsForFrame(settings, spec.frame, spec.size);
    const cacheKey = `${spec.frame}|${spec.size}|${spec.format}|${spec.label}|${settingsDigest(frameSettings)}`;
    let generated = cache.get(cacheKey);

    if (!generated) {
      const plan = buildRenderPlan(qr, frameSettings);
      const { blob, scan } = await buildCheckedExportResult(
        plan,
        frameSettings,
        spec.format,
      );
      generated = {
        data: new Uint8Array(await blob.arrayBuffer()),
        plan,
        scan,
      };
      cache.set(cacheKey, generated);
    }

    files.set(spec.path, generated.data);
    entries.push({
      path: spec.path,
      bytes: generated.data.byteLength,
      format: spec.format,
      frame: spec.frame,
      size: spec.size,
      scan: generated.scan,
    });

    if (spec.path.endsWith("-2048.png") && spec.path.includes("/Frames/")) {
      const svgPath = spec.path.replace(/-2048\.png$/, ".svg");
      const svgData = textBytes(buildSvgMarkup(generated.plan));
      files.set(svgPath, svgData);
      entries.push({
        path: svgPath,
        bytes: svgData.byteLength,
        format: "svg",
        frame: spec.frame,
        size: spec.size,
        scan: generated.scan,
      });
    }

    onProgress?.({
      completed: index + 1,
      total,
      label: `${spec.label} · ${spec.format.toUpperCase()}`,
    });
  }

  for (const style of QR_STYLES) {
    const styleSettings: StyleSettings = {
      ...settings,
      ...getStylePatch(style),
      artisticStyle: "none",
      frame: settings.frame,
      size: 2048,
    };
    const stylePlan = buildRenderPlan(qr, styleSettings, { watermark: false });
    const { blob, scan } = await buildCheckedExportResult(
      stylePlan,
      styleSettings,
      "png",
    );
    const styleData = new Uint8Array(await blob.arrayBuffer());
    const stylePath = `${KIT_ROOT}/Styles/${style.id}-2048.png`;
    files.set(stylePath, styleData);
    entries.push({
      path: stylePath,
      bytes: styleData.byteLength,
      format: "png",
      frame: styleSettings.frame.kind,
      size: 2048,
      scan,
    });
  }

  const styleManifest = JSON.stringify(
    QR_STYLES.map((style) => ({
      id: style.id,
      name: style.name,
      description: style.description,
      file: `Styles/${style.id}-2048.png`,
    })),
    null,
    2,
  );
  const styleManifestData = textBytes(styleManifest);
  files.set(`${KIT_ROOT}/Styles/styles.json`, styleManifestData);
  entries.push({
    path: `${KIT_ROOT}/Styles/styles.json`,
    bytes: styleManifestData.byteLength,
  });

  for (const design of FRAME_COLLECTION) {
    const svgPath = `${KIT_ROOT}/Backgrounds/${design.id}-palette.svg`;
    const svgData = textBytes(buildPaletteSvg(design));
    files.set(svgPath, svgData);
    entries.push({ path: svgPath, bytes: svgData.byteLength });
  }

  const paletteData = textBytes(buildPaletteJson());
  files.set(`${KIT_ROOT}/Backgrounds/frame-palettes.json`, paletteData);
  entries.push({
    path: `${KIT_ROOT}/Backgrounds/frame-palettes.json`,
    bytes: paletteData.byteLength,
  });

  for (const example of buildIntegrationFiles(settings)) {
    const data = textBytes(example.contents);
    files.set(example.path, data);
    entries.push({ path: example.path, bytes: data.byteLength });
  }

  const currentSlug = frameSlug(settings.frame.kind);
  const currentPngPath = `${KIT_ROOT}/QR-Codes/qora-${currentSlug}-2048.png`;
  const currentPng = files.get(currentPngPath);
  if (!currentPng) {
    throw new Error("The current design PNG was not generated.");
  }
  const currentPngScan = entries.find(
    (entry) => entry.path === currentPngPath,
  )?.scan;
  if (!currentPngScan) {
    throw new Error("The current design PNG was not checked by ScanCheck.");
  }

  const currentPngUrl = await bytesToDataUrl(currentPng, "image/png");
  const frameName = getKitFrameName(settings.frame.kind);
  const printSheets = [
    {
      path: `${KIT_ROOT}/Print-Sheets/qora-a4-print-sheet.html`,
      contents: buildPrintSheetHtml({
        title: `Qora A4 print sheet · ${frameName}`,
        pageSize: "A4",
        dataUrl: currentPngUrl,
        frameName,
      }),
    },
    {
      path: `${KIT_ROOT}/Print-Sheets/qora-letter-print-sheet.html`,
      contents: buildPrintSheetHtml({
        title: `Qora US Letter print sheet · ${frameName}`,
        pageSize: "Letter",
        dataUrl: currentPngUrl,
        frameName,
      }),
    },
  ];

  for (const sheet of printSheets) {
    const data = textBytes(sheet.contents);
    files.set(sheet.path, data);
    entries.push({
      path: sheet.path,
      bytes: data.byteLength,
      scan: currentPngScan,
    });
  }

  const report = JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      checks: entries
        .filter((entry) => entry.scan)
        .map((entry) => ({
          path: entry.path.replace(`${KIT_ROOT}/`, ""),
          frame: entry.frame,
          format: entry.format,
          size: entry.size,
          status: entry.scan?.status,
          contrastRatio: entry.scan?.contrastRatio,
          tests: entry.scan?.tests,
        })),
    },
    null,
    2,
  );
  const reportData = textBytes(report);
  files.set(`${KIT_ROOT}/Documentation/scan-check-report.json`, reportData);
  entries.push({
    path: `${KIT_ROOT}/Documentation/scan-check-report.json`,
    bytes: reportData.byteLength,
  });

  for (const doc of buildDocumentationFiles(settings, entries)) {
    const data = textBytes(doc.contents);
    files.set(doc.path, data);
    entries.push({ path: doc.path, bytes: data.byteLength });
  }

  const manifest = buildKitManifest({
    generatedAt: new Date().toISOString(),
    entries,
  });
  const manifestData = textBytes(manifest);
  files.set(`${KIT_ROOT}/manifest.json`, manifestData);

  onProgress?.({
    completed: total,
    total,
    label: "Packaging ZIP",
  });

  const archiveFiles: KitArchiveFile[] = Array.from(
    files,
    ([path, data]) => ({ path, data }),
  );

  return {
    blob: new Blob([toArrayBuffer(buildKitZip(archiveFiles))], {
      type: "application/zip",
    }),
    fileCount: files.size,
  };
}
