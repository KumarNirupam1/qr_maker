import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, getPresetStyle, STYLE_PRESETS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import {
  buildRenderPlan,
  MAX_HALFTONE_RADIUS_RATIO,
  MIN_HALFTONE_RADIUS_RATIO,
} from "@/lib/render/plan";
import type { StyleSettings } from "@/types";

const PAYLOAD = "https://qrstudio.in/menu";

function makeSettings(patch: Partial<StyleSettings>): StyleSettings {
  return {
    ...DEFAULT_SETTINGS,
    text: PAYLOAD,
    size: 1024,
    ...patch,
  };
}

describe("texture presets", () => {
  it("ships the spec presets and curated studio presets with texture settings", () => {
    expect(STYLE_PRESETS.map((preset) => preset.id)).toEqual([
      "terracotta-riso",
      "cobalt-statue",
      "paper-ink",
      "himalaya-dusk",
      "thar-sunset",
      "pixel-cloud",
      "violet-bloom",
      "mono-pop",
      "lagoon-blue",
      "rose-pop",
      "grove-green",
    ]);
    expect(new Set(STYLE_PRESETS.map((preset) => preset.moduleShape))).toEqual(
      new Set(["halftone", "hatch", "rounded", "dot", "pixel"]),
    );

    for (const preset of STYLE_PRESETS) {
      expect(preset.grain).toBeGreaterThanOrEqual(0);
      expect(preset.grain).toBeLessThanOrEqual(1);
      expect(preset.halftoneStrength).toBeGreaterThanOrEqual(0);
      expect(preset.halftoneStrength).toBeLessThanOrEqual(1);
    }
  });
});

describe("texture module rendering", () => {
  it("keeps halftone dots within the 38%-48% radius bounds and varies size", () => {
    const preset = STYLE_PRESETS.find(
      (item) => item.id === "cobalt-statue",
    );
    expect(preset).toBeDefined();
    if (!preset) {
      return;
    }

    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({
      ...getPresetStyle(preset),
      grain: 0,
      halftoneStrength: 1,
    });
    const plan = buildRenderPlan(qr, settings);
    const circles = plan.primitives.filter(
      (primitive) => primitive.t === "circle",
    );

    expect(circles.length).toBeGreaterThan(0);
    const radii = circles.map((circle) =>
      circle.t === "circle" ? circle.r : 0,
    );
    const minRatio = Math.min(...radii) / plan.cellSize;
    const maxRatio = Math.max(...radii) / plan.cellSize;

    expect(minRatio).toBeGreaterThanOrEqual(
      MIN_HALFTONE_RADIUS_RATIO - 0.001,
    );
    expect(maxRatio).toBeLessThanOrEqual(
      MAX_HALFTONE_RADIUS_RATIO + 0.001,
    );
    expect(maxRatio - minRatio).toBeGreaterThan(0.02);
  });

  it("renders pixel modules as inset squares on every data module", () => {
    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({
      moduleShape: "pixel",
      finderShape: "square",
      grain: 0,
    });
    const plan = buildRenderPlan(qr, settings);
    const smallRects = plan.primitives.filter(
      (primitive) =>
        primitive.t === "rect" &&
        primitive.w < plan.cellSize &&
        primitive.h < plan.cellSize,
    );

    expect(smallRects.length).toBeGreaterThan(0);
    for (const primitive of smallRects) {
      if (primitive.t !== "rect") {
        continue;
      }
      expect(primitive.w).toBeLessThan(plan.cellSize);
      expect(primitive.w).toBeGreaterThan(plan.cellSize * 0.85);
      expect(primitive.h).toBe(primitive.w);
    }
  });

  it("renders hatch modules as closed diagonal path polygons", () => {
    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({
      moduleShape: "hatch",
      finderShape: "square",
      grain: 0,
    });
    const plan = buildRenderPlan(qr, settings);
    const paths = plan.primitives.filter(
      (primitive) => primitive.t === "path",
    );

    expect(paths.length).toBeGreaterThan(0);
    expect(paths.length % 3).toBe(0);
    for (const primitive of paths) {
      if (primitive.t !== "path") {
        continue;
      }
      expect(primitive.d.startsWith("M")).toBe(true);
      expect(primitive.d.endsWith("Z")).toBe(true);
    }
  });

  it("renders circuit modules as nodes joined by thin traces", () => {
    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({
      moduleShape: "circuit",
      finderShape: "square",
      grain: 0,
    });
    const plan = buildRenderPlan(qr, settings);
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

  it("emits the grain primitive first only when grain is enabled", () => {
    const qr = createQrCode(PAYLOAD);
    const withoutGrain = buildRenderPlan(qr, makeSettings({ grain: 0 }));
    expect(
      withoutGrain.primitives.some((primitive) => primitive.t === "grain"),
    ).toBe(false);

    const withGrain = buildRenderPlan(qr, makeSettings({ grain: 0.5 }));
    const first = withGrain.primitives[0];
    expect(first?.t).toBe("grain");
    if (first?.t === "grain") {
      expect(first.w).toBe(withGrain.size);
      expect(first.h).toBe(withGrain.size);
      expect(first.strength).toBe(0.5);
    }
    expect(withGrain.primitives[1]?.t).not.toBe("grain");
  });
});
