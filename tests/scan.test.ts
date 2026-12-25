import { describe, expect, it } from "vitest";

import {
  CATALOG_TEMPLATES,
  resolveTemplateSettings,
} from "@/lib/catalog";
import { FRAME_COLLECTION } from "@/lib/frame-collection";
import { evaluateFillContrast, parseHexColor } from "@/lib/contrast";
import { ARTISTIC_STYLES, DEFAULT_SETTINGS, QR_STYLES, getStylePatch } from "@/lib/presets";
import { WATERMARK_BRAND_LABEL } from "@/lib/render/plan";
import { createQrCode } from "@/lib/qr";
import { buildRenderPlan, type RenderPlan } from "@/lib/render/plan";
import { decodeRgbaBuffer, evaluateScanStatus } from "@/lib/scan";
import type { StyleSettings } from "@/types";

function parsePolygonPath(d: string): { x: number; y: number }[] {
  const tokens = d.match(/[MLZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const points: { x: number; y: number }[] = [];
  let index = 0;

  while (index < tokens.length) {
    const token = tokens[index];
    if (token === "M" || token === "L" || token === "Z") {
      index += 1;
      continue;
    }
    const x = Number(token);
    const y = Number(tokens[index + 1]);
    points.push({ x, y });
    index += 2;
  }

  return points;
}

function isPointInPolygon(
  x: number,
  y: number,
  points: { x: number; y: number }[],
): boolean {
  let inside = false;

  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const a = points[i];
    const b = points[j];
    const intersects =
      a.y > y !== b.y > y &&
      x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x;
    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}

function blurRgba(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8ClampedArray {
  const horizontal = new Uint8ClampedArray(data.length);
  const output = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        let sum = 0;
        let count = 0;
        for (let dx = -1; dx <= 1; dx += 1) {
          const sx = x + dx;
          if (sx < 0 || sx >= width) {
            continue;
          }
          sum += data[(y * width + sx) * 4 + channel];
          count += 1;
        }
        horizontal[(y * width + x) * 4 + channel] = sum / count;
      }
      horizontal[(y * width + x) * 4 + 3] = 255;
    }
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        let sum = 0;
        let count = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          const sy = y + dy;
          if (sy < 0 || sy >= height) {
            continue;
          }
          sum += horizontal[(sy * width + x) * 4 + channel];
          count += 1;
        }
        output[(y * width + x) * 4 + channel] = sum / count;
      }
      output[(y * width + x) * 4 + 3] = 255;
    }
  }

  return output;
}

function rasterizePlanToRgba(
  plan: RenderPlan,
  scale = 1,
): { data: Uint8ClampedArray; width: number; height: number } {
  const width = Math.max(1, Math.round(plan.width * scale));
  const height = Math.max(1, Math.round(plan.height * scale));
  const data = new Uint8ClampedArray(width * height * 4);
  const bg = parseHexColor(plan.background.colors[0] ?? "#ffffff") ?? {
    r: 255,
    g: 255,
    b: 255,
  };

  for (let i = 0; i < width * height; i += 1) {
    const offset = i * 4;
    data[offset] = bg.r;
    data[offset + 1] = bg.g;
    data[offset + 2] = bg.b;
    data[offset + 3] = 255;
  }

  for (const primitive of plan.primitives) {
    if (primitive.t === "image" || primitive.t === "text") {
      continue;
    }

    const rgb = parseHexColor(primitive.fill.colors[0] ?? "#000000") ?? {
      r: 0,
      g: 0,
      b: 0,
    };

    if (primitive.t === "rect") {
      const x0 = Math.max(0, Math.floor(primitive.x * scale));
      const y0 = Math.max(0, Math.floor(primitive.y * scale));
      const x1 = Math.min(width, Math.ceil((primitive.x + primitive.w) * scale));
      const y1 = Math.min(
        height,
        Math.ceil((primitive.y + primitive.h) * scale),
      );

      for (let py = y0; py < y1; py += 1) {
        for (let px = x0; px < x1; px += 1) {
          const offset = (py * width + px) * 4;
          data[offset] = rgb.r;
          data[offset + 1] = rgb.g;
          data[offset + 2] = rgb.b;
        }
      }
    } else if (primitive.t === "circle") {
      const cx = primitive.cx * scale;
      const cy = primitive.cy * scale;
      const r = primitive.r * scale;
      const rSq = r * r;
      const x0 = Math.max(0, Math.floor(cx - r));
      const y0 = Math.max(0, Math.floor(cy - r));
      const x1 = Math.min(width, Math.ceil(cx + r));
      const y1 = Math.min(height, Math.ceil(cy + r));

      for (let py = y0; py < y1; py += 1) {
        for (let px = x0; px < x1; px += 1) {
          const dx = px + 0.5 - cx;
          const dy = py + 0.5 - cy;
          if (dx * dx + dy * dy <= rSq) {
            const offset = (py * width + px) * 4;
            data[offset] = rgb.r;
            data[offset + 1] = rgb.g;
            data[offset + 2] = rgb.b;
          }
        }
      }
    } else if (primitive.t === "path") {
      const points = parsePolygonPath(primitive.d).map((point) => ({
        x: point.x * scale,
        y: point.y * scale,
      }));
      if (points.length < 3) {
        continue;
      }
      const minX = Math.min(...points.map((point) => point.x));
      const maxX = Math.max(...points.map((point) => point.x));
      const minY = Math.min(...points.map((point) => point.y));
      const maxY = Math.max(...points.map((point) => point.y));
      const x0 = Math.max(0, Math.floor(minX));
      const y0 = Math.max(0, Math.floor(minY));
      const x1 = Math.min(width, Math.ceil(maxX));
      const y1 = Math.min(height, Math.ceil(maxY));

      for (let py = y0; py < y1; py += 1) {
        for (let px = x0; px < x1; px += 1) {
          if (isPointInPolygon(px + 0.5, py + 0.5, points)) {
            const offset = (py * width + px) * 4;
            data[offset] = rgb.r;
            data[offset + 1] = rgb.g;
            data[offset + 2] = rgb.b;
          }
        }
      }
    }
  }

  return { data, width, height };
}

describe("scan check & jsQR decoding", () => {
  it("decodes all shape and artistic styles across full, 50%, 25%, and blurred scales", () => {
    const text = "https://qrstudio.in/menu";
    const qr = createQrCode(text);
    const variants: { id: string; patch: Partial<StyleSettings> }[] = [
      ...QR_STYLES.map((style) => ({
        id: style.id,
        patch: getStylePatch(style),
      })),
      ...ARTISTIC_STYLES.map((style) => ({
        id: style.id,
        patch: { artisticStyle: style.id as StyleSettings["artisticStyle"] },
      })),
    ];

    for (const variant of variants) {
      const settings: StyleSettings = {
        ...DEFAULT_SETTINGS,
        ...variant.patch,
        text,
        size: 512,
      };
      const plan = buildRenderPlan(qr, settings);

      const fullBuf = rasterizePlanToRgba(plan, 1);
      const buf50 = rasterizePlanToRgba(plan, 0.5);
      const buf25 = rasterizePlanToRgba(plan, 0.25);
      const blurred = blurRgba(
        fullBuf.data,
        fullBuf.width,
        fullBuf.height,
      );

      const fullDecoded = decodeRgbaBuffer(
        fullBuf.data,
        fullBuf.width,
        fullBuf.height,
      );
      const decoded50 = decodeRgbaBuffer(buf50.data, buf50.width, buf50.height);
      const decoded25 = decodeRgbaBuffer(buf25.data, buf25.width, buf25.height);
      const decodedBlur = decodeRgbaBuffer(
        blurred,
        fullBuf.width,
        fullBuf.height,
      );

      expect(fullDecoded, `${variant.id} (full)`).toBe(text);
      expect(decoded50, `${variant.id} (50%)`).toBe(text);
      expect(decoded25, `${variant.id} (25%)`).toBe(text);
      expect(decodedBlur, `${variant.id} (blur)`).toBe(text);

      const result = evaluateScanStatus({
        fullDecoded,
        expectedText: text,
        scale50Ok: decoded50 === text,
        scale25Ok: decoded25 === text,
        blurOk: decodedBlur === text,
        contrast: evaluateFillContrast(settings.fill, settings.background),
        hasLogo: false,
      });

      expect(result.status, `${variant.id} status`).toBe("passed");
      expect(result.contrastRatio).toBeGreaterThanOrEqual(4);
    }
  }, 20_000);

  it("decodes circuit modules across full, 50%, 25%, and blurred scales", () => {
    const text = "https://qora.example/circuit-scan";
    const qr = createQrCode(text);
    const settings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      text,
      size: 512,
      artisticStyle: "circuit",
      finderShape: "rounded",
      fill: { kind: "gradient", colors: ["#3b1d8f", "#6d4aff"], angle: 45 },
    };
    const plan = buildRenderPlan(qr, settings);
    const fullBuf = rasterizePlanToRgba(plan, 1);
    const buf50 = rasterizePlanToRgba(plan, 0.5);
    const buf25 = rasterizePlanToRgba(plan, 0.25);
    const blurred = blurRgba(fullBuf.data, fullBuf.width, fullBuf.height);

    const fullDecoded = decodeRgbaBuffer(
      fullBuf.data,
      fullBuf.width,
      fullBuf.height,
    );
    const decoded50 = decodeRgbaBuffer(buf50.data, buf50.width, buf50.height);
    const decoded25 = decodeRgbaBuffer(buf25.data, buf25.width, buf25.height);
    const decodedBlur = decodeRgbaBuffer(
      blurred,
      fullBuf.width,
      fullBuf.height,
    );

    expect(fullDecoded).toBe(text);
    expect(decoded50).toBe(text);
    expect(decoded25).toBe(text);
    expect(decodedBlur).toBe(text);

    const result = evaluateScanStatus({
      fullDecoded,
      expectedText: text,
      scale50Ok: decoded50 === text,
      scale25Ok: decoded25 === text,
      blurOk: decodedBlur === text,
      contrast: evaluateFillContrast(settings.fill, settings.background),
      hasLogo: false,
    });

    expect(result.status).toBe("passed");
  });

  it("adds a compact corner watermark without changing the QR area", () => {
    const text = "https://qrstudio.in/free-proof";
    const qr = createQrCode(text);
    const settings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      text,
      size: 800,
    };
    const cleanPlan = buildRenderPlan(qr, settings);
    const plan = buildRenderPlan(qr, settings, { watermark: true });
    const trailing = plan.primitives.slice(-3);

    expect(plan.width).toBe(cleanPlan.width);
    expect(plan.height).toBe(cleanPlan.height);
    expect(plan.qrBox).toEqual(cleanPlan.qrBox);
    expect(plan.primitives.slice(0, cleanPlan.primitives.length)).toEqual(
      cleanPlan.primitives,
    );
    expect(trailing.map((primitive) => primitive.t)).toEqual([
      "rect",
      "image",
      "text",
    ]);
    const badge = trailing[0];
    expect(badge.t).toBe("rect");
    if (badge.t === "rect") {
      const coreLeft = plan.qrBox.x + plan.qrBox.quietZone * plan.cellSize;
      const coreTop = plan.qrBox.y + plan.qrBox.quietZone * plan.cellSize;
      const coreSize = plan.moduleCount * plan.cellSize;
      expect(badge.radius).toBeUndefined();
      expect(badge.h).toBeGreaterThan(coreSize * 0.06);
      expect(coreTop + coreSize - (badge.y + badge.h)).toBeLessThanOrEqual(
        plan.cellSize * 0.25,
      );
      expect(coreLeft + coreSize - (badge.x + badge.w)).toBeLessThanOrEqual(
        plan.cellSize * 0.4,
      );
    }
    expect(trailing[1]).toMatchObject({
      dataUrl: "/brand/qora-mark.png",
      clip: "square",
    });
    expect(trailing[1]).not.toHaveProperty("radius");
    expect(trailing[2]).toMatchObject({ text: WATERMARK_BRAND_LABEL });

    const buf = rasterizePlanToRgba(plan, 1);
    expect(decodeRgbaBuffer(buf.data, buf.width, buf.height)).toBe(text);
  });

  it("clears modules for a 20% center logo and still decodes accurately", () => {
    const text = "https://qrstudio.in/verify";
    const qr = createQrCode(text);
    const settings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      text,
      size: 512,
      logo: {
        dataUrl: "data:image/png;base64,iVBORw0KGgo=",
        scale: 0.2,
        padding: 0.75,
        shape: "rounded",
      },
    };

    const plan = buildRenderPlan(qr, settings);
    const hasLogoPrimitive = plan.primitives.some((p) => p.t === "image");
    expect(hasLogoPrimitive).toBe(true);

    const buf = rasterizePlanToRgba(plan, 1);
    const decoded = decodeRgbaBuffer(buf.data, buf.width, buf.height);
    expect(decoded).toBe(text);
  });

  it("fails low-contrast and inverted QR codes", () => {
    const text = "https://qrstudio.in";
    const qr = createQrCode(text);
    const lowContrastSettings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      text,
      size: 400,
      fill: { kind: "solid", colors: ["#d0d0d0"] },
      background: { kind: "solid", colors: ["#ffffff"] },
    };

    const plan = buildRenderPlan(qr, lowContrastSettings);
    const buf = rasterizePlanToRgba(plan, 1);
    const decoded = decodeRgbaBuffer(buf.data, buf.width, buf.height);

    const result = evaluateScanStatus({
      fullDecoded: decoded,
      expectedText: text,
      scale50Ok: false,
      scale25Ok: false,
      blurOk: false,
      contrast: evaluateFillContrast(
        lowContrastSettings.fill,
        lowContrastSettings.background,
      ),
    });

    expect(result.status).toBe("failed");
    expect(result.notes.length).toBeGreaterThan(0);

    // Inverted light-on-dark should fail decode due to dontInvert + contrast rule
    const invertedSettings: StyleSettings = {
      ...DEFAULT_SETTINGS,
      text,
      size: 400,
      fill: { kind: "solid", colors: ["#ffffff"] },
      background: { kind: "solid", colors: ["#141414"] },
    };
    const invertedBuf = rasterizePlanToRgba(
      buildRenderPlan(qr, invertedSettings),
      1,
    );
    expect(
      decodeRgbaBuffer(invertedBuf.data, invertedBuf.width, invertedBuf.height),
    ).toBeNull();
  });

  it("decodes card, ticket, and stamp frames with labels", () => {
    const text = "https://qrstudio.in/menu";
    const qr = createQrCode(text);

    for (const kind of ["card", "ticket", "stamp"] as const) {
      const settings: StyleSettings = {
        ...DEFAULT_SETTINGS,
        text,
        size: 512,
        frame: { kind, label: "Scan for menu" },
      };
      const plan = buildRenderPlan(qr, settings);
      const buf = rasterizePlanToRgba(plan, 1);
      const decoded = decodeRgbaBuffer(buf.data, buf.width, buf.height);

      expect(plan.width).toBeLessThanOrEqual(512);
      expect(plan.height).toBeLessThanOrEqual(512);
      expect(decoded, kind).toBe(text);
    }
  });

  it("decodes every unified frame collection design across full, 50%, 25%, and blurred scales", () => {
    const text = "https://qrstudio.in/frame-collection";
    const qr = createQrCode(text);

    for (const design of FRAME_COLLECTION) {
      const settings: StyleSettings = {
        ...DEFAULT_SETTINGS,
        text,
        size: 1024,
        frame: {
          kind: design.id,
          label: design.defaultLabel,
          labelColor: design.labelColor,
        },
      };
      const plan = buildRenderPlan(qr, settings);
      const fullBuf = rasterizePlanToRgba(plan, 1);
      const buf50 = rasterizePlanToRgba(plan, 0.5);
      const buf25 = rasterizePlanToRgba(plan, 0.25);
      const blurred = blurRgba(fullBuf.data, fullBuf.width, fullBuf.height);

      const fullDecoded = decodeRgbaBuffer(
        fullBuf.data,
        fullBuf.width,
        fullBuf.height,
      );
      const decoded50 = decodeRgbaBuffer(buf50.data, buf50.width, buf50.height);
      const decoded25 = decodeRgbaBuffer(buf25.data, buf25.width, buf25.height);
      const decodedBlur = decodeRgbaBuffer(
        blurred,
        fullBuf.width,
        fullBuf.height,
      );

      expect(fullDecoded, `${design.id} (full)`).toBe(text);
      expect(decoded50, `${design.id} (50%)`).toBe(text);
      expect(decoded25, `${design.id} (25%)`).toBe(text);
      expect(decodedBlur, `${design.id} (blur)`).toBe(text);

      const result = evaluateScanStatus({
        fullDecoded,
        expectedText: text,
        scale50Ok: decoded50 === text,
        scale25Ok: decoded25 === text,
        blurOk: decodedBlur === text,
        contrast: evaluateFillContrast(settings.fill, settings.background),
        hasLogo: false,
      });

      expect(result.status, `${design.id} status`).toBe("passed");
      expect(result.contrastRatio, `${design.id} contrast`).toBeGreaterThanOrEqual(4);
    }
  }, 60_000);

  it("passes ScanCheck for every catalog template across all scales and blur", () => {
    for (const template of CATALOG_TEMPLATES) {
      const settings = resolveTemplateSettings(template);
      const qr = createQrCode(settings.text.trim());
      const plan = buildRenderPlan(qr, settings);
      const fullBuf = rasterizePlanToRgba(plan, 1);
      const buf50 = rasterizePlanToRgba(plan, 0.5);
      const buf25 = rasterizePlanToRgba(plan, 0.25);
      const blurred = blurRgba(
        fullBuf.data,
        fullBuf.width,
        fullBuf.height,
      );

      const fullDecoded = decodeRgbaBuffer(
        fullBuf.data,
        fullBuf.width,
        fullBuf.height,
      );
      const decoded50 = decodeRgbaBuffer(buf50.data, buf50.width, buf50.height);
      const decoded25 = decodeRgbaBuffer(buf25.data, buf25.width, buf25.height);
      const decodedBlur = decodeRgbaBuffer(
        blurred,
        fullBuf.width,
        fullBuf.height,
      );

      expect(fullDecoded, `${template.id} (full)`).toBe(settings.text);
      expect(decoded50, `${template.id} (50%)`).toBe(settings.text);
      expect(decoded25, `${template.id} (25%)`).toBe(settings.text);
      expect(decodedBlur, `${template.id} (blur)`).toBe(settings.text);

      const result = evaluateScanStatus({
        fullDecoded,
        expectedText: settings.text,
        scale50Ok: decoded50 === settings.text,
        scale25Ok: decoded25 === settings.text,
        blurOk: decodedBlur === settings.text,
        contrast: evaluateFillContrast(settings.fill, settings.background),
        hasLogo: Boolean(settings.logo),
      });

      expect(result.status, `${template.id} status`).toBe("passed");
      expect(result.contrastRatio, `${template.id} contrast`).toBeGreaterThanOrEqual(4);
    }
  }, 60_000);

  it("never reports passed when decoded text differs or reduced scale fails", () => {
    const highContrast = evaluateFillContrast(
      { kind: "solid", colors: ["#141414"] },
      { kind: "solid", colors: ["#ffffff"] },
    );

    const mismatch = evaluateScanStatus({
      fullDecoded: "https://wrong.example",
      expectedText: "https://qrstudio.in",
      scale50Ok: true,
      scale25Ok: true,
      blurOk: true,
      contrast: highContrast,
    });
    expect(mismatch.status).toBe("failed");

    const risky = evaluateScanStatus({
      fullDecoded: "https://qrstudio.in",
      expectedText: "https://qrstudio.in",
      scale50Ok: true,
      scale25Ok: false,
      blurOk: true,
      contrast: highContrast,
    });
    expect(risky.status).toBe("risky");
  });
});
