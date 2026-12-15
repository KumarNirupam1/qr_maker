import { describe, expect, it } from "vitest";

import {
  contrastRatio,
  evaluateFillContrast,
  parseHexColor,
  relativeLuminance,
} from "@/lib/contrast";
import { STYLE_PRESETS } from "@/lib/presets";

describe("contrast utilities", () => {
  it("parses 3, 6, and 8-digit hex colors", () => {
    expect(parseHexColor("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHexColor("#b5431a")).toEqual({ r: 181, g: 67, b: 26 });
    expect(parseHexColor("#141414ff")).toEqual({ r: 20, g: 20, b: 20 });
    expect(parseHexColor("not-a-color")).toBeNull();
  });

  it("computes standard black/white luminance and 21:1 contrast", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBe(1);
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#141414", "#141414")).toBeCloseTo(1, 5);
  });

  it("passes high-contrast dark-on-light fills", () => {
    const result = evaluateFillContrast(
      { kind: "solid", colors: ["#141414"] },
      { kind: "solid", colors: ["#F4EFE6"] },
    );

    expect(result.isDarkOnLight).toBe(true);
    expect(result.ratio).toBeGreaterThan(14);
    expect(result.status).toBe("passed");
    expect(result.notes).toHaveLength(0);
  });

  it("marks borderline 3:1 to 4:1 fills as risky", () => {
    // #767676 on #e6e6e6 is ~3.6:1
    const result = evaluateFillContrast(
      { kind: "solid", colors: ["#767676"] },
      { kind: "solid", colors: ["#e6e6e6"] },
    );

    expect(result.ratio).toBeGreaterThanOrEqual(3);
    expect(result.ratio).toBeLessThan(4);
    expect(result.status).toBe("risky");
    expect(result.notes.length).toBeGreaterThan(0);
  });

  it("fails low-contrast fills and weak gradient stops", () => {
    const lowContrast = evaluateFillContrast(
      { kind: "solid", colors: ["#cccccc"] },
      { kind: "solid", colors: ["#ffffff"] },
    );
    expect(lowContrast.status).toBe("failed");

    const weakGradient = evaluateFillContrast(
      { kind: "gradient", colors: ["#141414", "#d8d8d8"], angle: 45 },
      { kind: "solid", colors: ["#ffffff"] },
    );
    expect(weakGradient.minStopRatio).toBeLessThan(3);
    expect(weakGradient.status).toBe("failed");
  });

  it("fails inverted light-on-dark fills", () => {
    const inverted = evaluateFillContrast(
      { kind: "solid", colors: ["#ffffff"] },
      { kind: "solid", colors: ["#141414"] },
    );

    expect(inverted.isDarkOnLight).toBe(false);
    expect(inverted.status).toBe("failed");
  });

  it("validates all STYLE_PRESETS pass the >= 4:1 scan threshold", () => {
    for (const preset of STYLE_PRESETS) {
      const evaluation = evaluateFillContrast(preset.fill, preset.background);
      expect(evaluation.isDarkOnLight, preset.id).toBe(true);
      expect(evaluation.minStopRatio, preset.id).toBeGreaterThanOrEqual(4);
      expect(evaluation.status, preset.id).toBe("passed");
    }
  });
});
