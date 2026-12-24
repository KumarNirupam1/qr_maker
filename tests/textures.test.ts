import { describe, expect, it } from "vitest";

import {
  ARTISTIC_STYLES,
  DEFAULT_SETTINGS,
  QR_STYLES,
  getStylePatch,
  type QRStyleId,
} from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { buildRenderPlan } from "@/lib/render/plan";
import type { ArtisticStyle, StyleSettings } from "@/types";

const PAYLOAD = "https://qrstudio.in/menu";

function makeSettings(patch: Partial<StyleSettings>): StyleSettings {
  return {
    ...DEFAULT_SETTINGS,
    text: PAYLOAD,
    size: 1024,
    ...patch,
  };
}

describe("shape styles", () => {
  it("ships the five shape styles and three artistic styles", () => {
    expect(QR_STYLES.map((style) => style.id)).toEqual([
      "classic",
      "rounded",
      "thin",
      "smooth",
      "circles",
    ]);
    expect(QR_STYLES.map((style) => style.moduleShape)).toEqual([
      "square",
      "rounded",
      "thin",
      "smooth",
      "dot",
    ]);
    expect(ARTISTIC_STYLES.map((style) => style.id)).toEqual([
      "circuit",
      "ink",
      "mosaic",
    ]);
  });

  it("renders circles as circular modules and finders", () => {
    const plan = buildRenderPlan(
      createQrCode(PAYLOAD),
      makeSettings(getStylePatch("circles")),
    );

    expect(
      plan.primitives.some((primitive) => primitive.t === "circle"),
    ).toBe(true);
    expect(
      plan.primitives.some(
        (primitive) =>
          primitive.t === "rect" &&
          primitive.w <= plan.cellSize &&
          primitive.h <= plan.cellSize,
      ),
    ).toBe(true);
  });

  it("insets thin modules and connects smooth modules", () => {
    const thin = buildRenderPlan(
      createQrCode(PAYLOAD),
      makeSettings(getStylePatch("thin")),
    );
    const smooth = buildRenderPlan(
      createQrCode(PAYLOAD),
      makeSettings(getStylePatch("smooth")),
    );

    const thinModules = thin.primitives.filter(
      (primitive) =>
        primitive.t === "rect" &&
        primitive.w < thin.cellSize &&
        primitive.h < thin.cellSize &&
        primitive.w > thin.cellSize * 0.5,
    );
    expect(thinModules.length).toBeGreaterThan(0);

    const smoothConnectors = smooth.primitives.filter(
      (primitive) =>
        primitive.t === "rect" &&
        primitive.w === smooth.cellSize &&
        primitive.h < smooth.cellSize,
    );
    expect(smoothConnectors.length).toBeGreaterThan(0);
  });
});

describe("artistic style rendering", () => {
  it("renders circuit modules as nodes joined by rounded traces", () => {
    const plan = buildRenderPlan(
      createQrCode(PAYLOAD),
      makeSettings({ artisticStyle: "circuit" }),
    );
    const rects = plan.primitives.filter(
      (primitive) => primitive.t === "rect",
    );
    const nodes = rects.filter(
      (primitive) =>
        primitive.t === "rect" &&
        Math.abs(primitive.w - plan.cellSize * 0.68) < 0.01 &&
        primitive.w === primitive.h,
    );
    const traces = rects.filter(
      (primitive) =>
        primitive.t === "rect" &&
        ((Math.abs(primitive.h - plan.cellSize * 0.3) < 0.01 &&
          Math.abs(primitive.w - plan.cellSize) < 0.01) ||
          (Math.abs(primitive.w - plan.cellSize * 0.3) < 0.01 &&
            Math.abs(primitive.h - plan.cellSize) < 0.01)),
    );

    expect(nodes.length).toBeGreaterThan(0);
    expect(traces.length).toBeGreaterThan(0);
    for (const trace of traces) {
      if (trace.t !== "rect") {
        continue;
      }
      expect(trace.radius).toBeGreaterThan(0);
    }
  });

  it("emits ink curves and mosaic polygons for artistic styles", () => {
    for (const artisticStyle of ["ink", "mosaic"] as const satisfies readonly ArtisticStyle[]) {
      const plan = buildRenderPlan(
        createQrCode(PAYLOAD),
        makeSettings({ artisticStyle }),
      );
      const paths = plan.primitives.filter(
        (primitive) => primitive.t === "path",
      );

      expect(paths.length, artisticStyle).toBeGreaterThan(0);
      for (const primitive of paths) {
        if (primitive.t !== "path") {
          continue;
        }
        expect(primitive.d.startsWith("M"), artisticStyle).toBe(true);
        expect(primitive.d.endsWith("Z"), artisticStyle).toBe(true);
      }
    }
  });

  it("renders every shape style to a non-empty plan", () => {
    for (const style of QR_STYLES) {
      const plan = buildRenderPlan(
        createQrCode(PAYLOAD),
        makeSettings(getStylePatch(style.id as QRStyleId)),
      );
      expect(plan.primitives.length, style.id).toBeGreaterThan(20);
    }
  });
});
