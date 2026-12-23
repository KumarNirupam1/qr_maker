import { zipSync } from "fflate";

import {
  FRAME_COLLECTION,
  getFrameCollectionDesign,
  type FrameCollectionDesign,
} from "@/lib/frame-collection";
import type { ScanResult } from "@/types";
import type { FrameKind, FrameOptions, StyleSettings } from "@/types";

export const KIT_ROOT = "Qora-Kit";
export const KIT_ARCHIVE_VERSION = 1;

export const KIT_FOLDERS = [
  "QR-Codes",
  "Frames",
  "PNG",
  "JPG",
  "SVG",
  "PDF",
  "Print-Sheets",
  "Styles",
  "Integration-Examples",
  "Documentation",
  "Backgrounds",
] as const;

export type KitFormat = "png" | "jpg" | "svg" | "pdf";

export interface KitAssetSpec {
  path: string;
  frame: FrameKind;
  label: string;
  size: number;
  format: KitFormat;
}

export interface KitArchiveFile {
  path: string;
  data: Uint8Array;
}

export interface KitManifestEntry {
  path: string;
  bytes: number;
  format?: KitFormat;
  frame?: FrameKind;
  size?: number;
  scan?: ScanResult;
}

export interface KitPrintSheetInput {
  title: string;
  pageSize: "A4" | "Letter";
  dataUrl: string;
  frameName: string;
}

export interface KitManifestInput {
  generatedAt: string;
  entries: readonly KitManifestEntry[];
}

function pathSegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "qora";
}

export function frameSlug(kind: FrameKind): string {
  return kind === "none" ? "no-frame" : pathSegment(kind);
}

export function kitSettingsForFrame(
  settings: StyleSettings,
  kind: FrameKind,
  size: number,
): StyleSettings {
  const design = getFrameCollectionDesign(kind);
  const isCurrent = settings.frame.kind === kind;
  let frame: FrameOptions;

  if (design) {
    const label =
      isCurrent && settings.frame.label?.trim()
        ? settings.frame.label.trim()
        : design.defaultLabel;
    const labelColor =
      isCurrent && settings.frame.labelColor
        ? settings.frame.labelColor
        : design.labelColor;
    frame = { kind, label, labelColor };
  } else if (isCurrent) {
    frame = { ...settings.frame, kind };
  } else {
    frame = { kind, label: "SCAN ME" };
  }

  return { ...settings, frame, size };
}

export function getKitFrameName(kind: FrameKind): string {
  const design = getFrameCollectionDesign(kind);
  if (design) {
    return design.name;
  }

  return kind === "none"
    ? "No frame"
    : kind
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

export function buildKitAssetPlan(settings: StyleSettings): KitAssetSpec[] {
  const current = settings.frame.kind;
  const currentSlug = frameSlug(current);
  const currentName = getKitFrameName(current);
  const specs: KitAssetSpec[] = [];

  const addCurrent = (format: KitFormat, size: number, path: string) => {
    specs.push({
      path: `${KIT_ROOT}/${path}`,
      frame: current,
      label: currentName,
      size,
      format,
    });
  };

  addCurrent("png", 1024, `QR-Codes/qora-${currentSlug}-1024.png`);
  addCurrent("png", 2048, `QR-Codes/qora-${currentSlug}-2048.png`);
  addCurrent("jpg", 2048, `QR-Codes/qora-${currentSlug}.jpg`);
  addCurrent("svg", 2048, `QR-Codes/qora-${currentSlug}.svg`);
  addCurrent("pdf", 2048, `QR-Codes/qora-${currentSlug}.pdf`);

  addCurrent("png", 1024, `PNG/qora-${currentSlug}-1024.png`);
  addCurrent("png", 2048, `PNG/qora-${currentSlug}-2048.png`);
  addCurrent("jpg", 2048, `JPG/qora-${currentSlug}.jpg`);
  addCurrent("svg", 2048, `SVG/qora-${currentSlug}.svg`);
  addCurrent("pdf", 2048, `PDF/qora-${currentSlug}.pdf`);

  for (const design of FRAME_COLLECTION) {
    specs.push({
      path: `${KIT_ROOT}/Frames/${design.id}-2048.png`,
      frame: design.id,
      label: design.name,
      size: 2048,
      format: "png",
    });
  }

  return specs;
}

function escapeHtml(value: string): string {
  return value.replace(/[<>&"']/g, (character) => {
    switch (character) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return character;
    }
  });
}

function escapeXml(value: string): string {
  return escapeHtml(value);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildPaletteSvg(design: FrameCollectionDesign): string {
  const { palette } = design;
  const gradientId = `palette-${design.id}`;
  const swatches = [
    ["Outer", palette.outer],
    ["Outer alt", palette.outerAlt],
    ["Panel", palette.panel],
    ["Border", palette.border],
    ["Ink", palette.ink],
    ["Accent", palette.accent],
    ["Accent alt", palette.accentAlt],
    ["Soft", palette.soft],
  ]
    .map(
      ([label, color], index) =>
        `<g transform="translate(${40 + (index % 4) * 180} ${150 + Math.floor(index / 4) * 90})"><rect width="150" height="56" rx="12" fill="${escapeXml(color)}" stroke="#1f2937" stroke-opacity=".14"/><text x="12" y="22" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="#111827">${escapeXml(label)}</text><text x="12" y="40" font-family="ui-monospace, monospace" font-size="11" fill="#374151">${escapeXml(color)}</text></g>`,
    )
    .join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360">`,
    `<defs><linearGradient id="${gradientId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${escapeXml(palette.outer)}"/><stop offset=".55" stop-color="${escapeXml(palette.panel)}"/><stop offset="1" stop-color="${escapeXml(palette.outerAlt)}"/></linearGradient></defs>`,
    `<rect width="800" height="360" rx="28" fill="url(#${gradientId})"/>`,
    `<text x="40" y="70" font-family="Bricolage Grotesque, Inter, Arial, sans-serif" font-size="34" font-weight="700" fill="${escapeXml(palette.ink)}">${escapeXml(design.name)}</text>`,
    `<text x="40" y="104" font-family="Inter, Arial, sans-serif" font-size="16" fill="${escapeXml(palette.ink)}" opacity=".72">${escapeXml(design.description)}</text>`,
    swatches,
    `</svg>`,
  ].join("");
}

export function buildPaletteJson(): string {
  return JSON.stringify(
    FRAME_COLLECTION.map((design) => ({
      id: design.id,
      name: design.name,
      description: design.description,
      defaultLabel: design.defaultLabel,
      labelStyle: design.labelStyle,
      labelColor: design.labelColor,
      palette: design.palette,
      spacing: design.spacing,
    })),
    null,
    2,
  );
}

export function buildPrintSheetHtml({
  title,
  pageSize,
  dataUrl,
  frameName,
}: KitPrintSheetInput): string {
  const cells = Array.from({ length: 6 }, (_, index) => {
    return `<article class="cell"><img src="${dataUrl}" alt="${escapeHtml(frameName)} QR code ${index + 1}"/><p>${escapeHtml(frameName)} · copy ${index + 1}</p></article>`;
  }).join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeHtml(title)}</title>
<style>
@page { size: ${pageSize}; margin: 10mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #111827; font-family: Inter, Arial, sans-serif; background: #fff; }
header { margin-bottom: 7mm; }
h1 { margin: 0; font-size: 18pt; letter-spacing: -0.03em; }
p { margin: 2mm 0 0; font-size: 9pt; color: #4b5563; }
.sheet { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6mm; }
.cell { display: flex; min-height: 82mm; flex-direction: column; align-items: center; justify-content: center; gap: 3mm; border: 0.3mm dashed #9ca3af; border-radius: 4mm; padding: 5mm; break-inside: avoid; }
.cell img { display: block; width: 100%; height: auto; max-height: 68mm; object-fit: contain; }
.cell p { margin: 0; font-size: 8pt; color: #6b7280; }
footer { margin-top: 6mm; font-size: 8pt; color: #6b7280; }
</style>
</head>
<body>
<header><h1>${escapeHtml(title)}</h1><p>Print at 100% scale. Keep the quiet zone clear and test a printed copy before a full run.</p></header>
<main class="sheet">${cells}</main>
<footer>Qora Business Print Kit · generated in your browser · no payload or logo uploaded.</footer>
</body>
</html>`;
}

export function buildIntegrationFiles(
  settings: StyleSettings,
): { path: string; contents: string }[] {
  const currentSlug = frameSlug(settings.frame.kind);
  const asset = `../QR-Codes/qora-${currentSlug}-2048.png`;
  const frameName = getKitFrameName(settings.frame.kind);

  return [
    {
      path: `${KIT_ROOT}/Integration-Examples/index.html`,
      contents: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Qora QR integration example</title>
<style>body{font-family:Inter,Arial,sans-serif;margin:40px;background:#f8f7ff;color:#171123}main{max-width:520px;margin:0 auto;padding:28px;border:1px solid #e7e2f4;border-radius:24px;background:#fff;text-align:center}img{width:100%;max-width:360px;height:auto}</style>
</head>
<body><main><h1>Scan to open</h1><img src="${asset}" alt="${escapeHtml(frameName)} QR code"/><p>Replace the payload and regenerate in Qora before publishing.</p></main></body>
</html>`,
    },
    {
      path: `${KIT_ROOT}/Integration-Examples/qr-component.jsx`,
      contents: `export function QoraQr({ src = "${asset}", alt = "${frameName} QR code" }) {
  return <img src={src} alt={alt} width="1024" height="1024" />;
}
`,
    },
    {
      path: `${KIT_ROOT}/Integration-Examples/qr-component.html`,
      contents: `<qora-qr src="${asset}" alt="${escapeHtml(frameName)} QR code"></qora-qr>
<script>
customElements.define("qora-qr", class extends HTMLElement {
  connectedCallback() {
    const img = document.createElement("img");
    img.src = this.getAttribute("src") || "";
    img.alt = this.getAttribute("alt") || "QR code";
    img.width = 1024;
    img.height = 1024;
    this.append(img);
  }
});
</script>
`,
    },
    {
      path: `${KIT_ROOT}/Integration-Examples/README.md`,
      contents: `# Integration examples

The examples reference \`${asset}\` from this folder. Copy the QR file and the snippet into the same relative structure, or update the \`src\` path.

- \`index.html\` — plain HTML image.
- \`qr-component.jsx\` — React component.
- \`qr-component.html\` — small custom element example.

Always keep the QR code at a readable size and preserve its quiet zone.
`,
    },
  ];
}

export function buildDocumentationFiles(
  settings: StyleSettings,
  manifestEntries: readonly KitManifestEntry[],
): { path: string; contents: string }[] {
  const frameName = getKitFrameName(settings.frame.kind);
  const files = manifestEntries
    .map((entry) => `- \`${entry.path.replace(`${KIT_ROOT}/`, "")}\` — ${formatBytes(entry.bytes)}${entry.scan ? ` · ScanCheck ${entry.scan.status}` : ""}`)
    .join("\n");

  return [
    {
      path: `${KIT_ROOT}/Documentation/README.md`,
      contents: `# Qora Business Print Kit

This archive was generated in the browser for the current payload and **${frameName}** frame. No payload, logo, or generated image was uploaded to a server.

## Folders

- \`QR-Codes/\` — current design in PNG, JPG, SVG, and PDF.
- \`Frames/\` — all 17 illustrated frames rendered with this payload, plus vector SVGs.
- \`PNG/\`, \`JPG/\`, \`SVG/\`, \`PDF/\` — format-specific copies of the current design.
- \`Print-Sheets/\` — A4 and US Letter 2×3 print sheets using the current design.
- \`Integration-Examples/\` — HTML, React, and custom-element examples.
- \`Backgrounds/\` — frame palette references generated from the collection metadata.
- \`Documentation/\` — this guide, print notes, and the scan-check report.

## Generated files

${files}

## Print advice

Print at 100% scale, keep the quiet zone clear, and test a printed proof with your phone before a full run. Screens and glossy stock can change perceived contrast.
`,
    },
    {
      path: `${KIT_ROOT}/Documentation/print-guide.md`,
      contents: `# Print guide

1. Open the PDF files for single-code layouts. Use the HTML print sheets for 2×3 multi-up pages.
2. Print at 100% or “actual size” — do not use “fit to page”.
3. Keep at least 4 modules of clear space around each QR code.
4. Test one printed copy with at least two phones in indoor and outdoor light.
5. For stickers, table tents, and packaging, leave bleed and safe margins around the artwork.
6. Re-check the payload before every print run. Static QR codes never expire, but the destination can change.

The included ScanCheck report covers full-size, 50%, 25%, 1px blur, exact-content, and contrast checks for every generated code.
`,
    },
    {
      path: `${KIT_ROOT}/Documentation/license.md`,
      contents: `# Licence

This Business Print Kit is licensed for the purchaser's own business and client projects. Do not resell the Qora frame collection or the generated archive as a competing QR template pack.

The QR payload remains the purchaser's responsibility. Verify links, UPI details, Wi-Fi credentials, and printed proofs before distribution.
`,
    },
  ];
}

export function buildKitManifest({
  generatedAt,
  entries,
}: KitManifestInput): string {
  return JSON.stringify(
    {
      product: "Qora Business Print Kit",
      archiveVersion: KIT_ARCHIVE_VERSION,
      generatedAt,
      generatedInBrowser: true,
      files: entries.map((entry) => ({
        path: entry.path.replace(`${KIT_ROOT}/`, ""),
        bytes: entry.bytes,
        ...(entry.format ? { format: entry.format } : {}),
        ...(entry.frame ? { frame: entry.frame } : {}),
        ...(entry.size ? { size: entry.size } : {}),
        ...(entry.scan
          ? {
              scan: {
                status: entry.scan.status,
                contrastRatio: entry.scan.contrastRatio,
                tests: entry.scan.tests,
              },
            }
          : {}),
      })),
    },
    null,
    2,
  );
}

export function buildKitZip(files: readonly KitArchiveFile[]): Uint8Array {
  const archive: Record<string, Uint8Array> = {};
  for (const file of files) {
    archive[file.path] = file.data;
  }
  return zipSync(archive, { level: 6 });
}
