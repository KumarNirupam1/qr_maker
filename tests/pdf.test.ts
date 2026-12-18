import { describe, expect, it } from "vitest";

import {
  PDF_DEFAULT_TITLE,
  PDF_PRINT_DPI,
  buildPdfFromImage,
  compressRgbForPdf,
  imageDataToRgb,
} from "@/lib/render/pdf";

function ascii(bytes: Uint8Array): string {
  return new TextDecoder("latin1").decode(bytes);
}

describe("print PDF builder", () => {
  it("builds a one-page PDF with an embedded RGB image and valid xref offsets", () => {
    const rgb = new Uint8Array([255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255]);
    const pdf = buildPdfFromImage({ width: 2, height: 2, rgb });
    const text = ascii(pdf);

    expect(text.startsWith("%PDF-1.4\n")).toBe(true);
    expect(text).toContain("/Type /Catalog /Pages 2 0 R");
    expect(text).toContain("/MediaBox [0 0 0.48 0.48]");
    expect(text).toContain("/Width 2 /Height 2");
    expect(text).toContain("/ColorSpace /DeviceRGB /BitsPerComponent 8");
    expect(text).not.toContain("/Filter");
    expect(text).toContain(`/Title (${PDF_DEFAULT_TITLE})`);
    expect(text).toContain("q 0.48 0 0 0.48 0 0 cm /Im0 Do Q");
    expect(text).toContain("startxref");
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);

    const xrefOffset = Number(text.match(/startxref\n(\d+)\n%%EOF/)?.[1]);
    expect(Number.isFinite(xrefOffset)).toBe(true);
    expect(text.slice(xrefOffset, xrefOffset + 4)).toBe("xref");

    const xrefLines = text.slice(xrefOffset).split("\n").slice(3, 9);
    expect(xrefLines).toHaveLength(6);

    for (let index = 0; index < xrefLines.length; index += 1) {
      const offset = Number(xrefLines[index].slice(0, 10));
      expect(Number.isFinite(offset)).toBe(true);
      expect(text.startsWith(`${index + 1} 0 obj\n`, offset)).toBe(true);
    }
  });

  it("records FlateDecode when compressed image data is supplied", () => {
    const rgb = new Uint8Array([1, 2, 3, 4, 5, 6]);
    const pdf = buildPdfFromImage({
      width: 2,
      height: 1,
      rgb,
      filter: "FlateDecode",
      dpi: 300,
      title: "Custom (title)",
    });
    const text = ascii(pdf);

    expect(text).toContain("/Filter /FlateDecode");
    expect(text).toContain("/Title (Custom \\(title\\))");
    expect(text).toContain("/Length 6");
  });

  it("scales the page from pixels using the requested DPI", () => {
    const width = 2048;
    const height = 1024;
    const rgb = new Uint8Array(width * height * 3);
    const pdf = buildPdfFromImage({
      width,
      height,
      rgb,
      dpi: PDF_PRINT_DPI,
    });
    const text = ascii(pdf);

    expect(text).toContain("/MediaBox [0 0 491.52 245.76]");
    expect(text).toContain("q 491.52 0 0 245.76 0 0 cm /Im0 Do Q");
  });

  it("rejects invalid image dimensions and mismatched RGB data", () => {
    expect(() =>
      buildPdfFromImage({ width: 2, height: 2, rgb: new Uint8Array(3) }),
    ).toThrow("RGB data");
    expect(() =>
      buildPdfFromImage({ width: 0, height: 2, rgb: new Uint8Array() }),
    ).toThrow("dimensions");
    expect(() =>
      buildPdfFromImage({
        width: 2,
        height: 2,
        rgb: new Uint8Array(12),
        dpi: 0,
      }),
    ).toThrow("DPI");
  });

  it("compresses RGB data when CompressionStream is available", async () => {
    const rgb = new Uint8Array(2048);
    rgb[0] = 12;
    rgb[2047] = 240;
    const compressed = await compressRgbForPdf(rgb);

    expect(compressed).not.toBeNull();
    if (!compressed) {
      return;
    }

    const compressedBuffer = new ArrayBuffer(compressed.byteLength);
    new Uint8Array(compressedBuffer).set(compressed);
    const stream = new Blob([compressedBuffer])
      .stream()
      .pipeThrough(new DecompressionStream("deflate"));
    const restored = new Uint8Array(await new Response(stream).arrayBuffer());
    expect(Array.from(restored)).toEqual(Array.from(rgb));
  });

  it("drops alpha while converting canvas image data to RGB", () => {
    const rgba = new Uint8ClampedArray([
      255, 0, 0, 255, 0, 255, 0, 128, 0, 0, 255, 0, 10, 20, 30, 255,
    ]);

    expect(Array.from(imageDataToRgb(rgba, 2, 2))).toEqual([
      255, 0, 0, 0, 255, 0, 0, 0, 255, 10, 20, 30,
    ]);
    expect(() => imageDataToRgb(rgba, 3, 2)).toThrow("Image data");
  });
});
