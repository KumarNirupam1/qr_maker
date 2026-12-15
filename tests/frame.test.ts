import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { buildRenderPlan } from "@/lib/render/plan";
import type { FrameOptions, StyleSettings } from "@/types";

const PAYLOAD = "https://qrstudio.in/menu";

function makeSettings(patch: Partial<StyleSettings>): StyleSettings {
  return {
    ...DEFAULT_SETTINGS,
    text: PAYLOAD,
    size: 1024,
    grain: 0,
    ...patch,
  };
}

function planFor(frame: FrameOptions) {
  const qr = createQrCode(PAYLOAD);
  return buildRenderPlan(qr, makeSettings({ frame }));
}

describe("frame rendering", () => {
  it("keeps no-frame plans square and text-free", () => {
    const plan = planFor({ kind: "none", label: "Scan me" });

    expect(plan.width).toBe(plan.size);
    expect(plan.height).toBe(plan.size);
    expect(plan.size).toBeLessThanOrEqual(1024);
    expect(
      plan.primitives.some((primitive) => primitive.t === "text"),
    ).toBe(false);
  });

  it("adds card, ticket, and stamp geometry with labels below the quiet zone", () => {
    for (const kind of ["card", "ticket", "stamp"] as const) {
      const plan = planFor({
        kind,
        label: "Scan for menu",
        labelColor: "#b5431a",
      });
      const qrCoreSize = plan.cellSize * (plan.moduleCount + 4 * 2);
      const offsetY = (plan.width - qrCoreSize) / 2;
      const textPrimitive = plan.primitives.find(
        (primitive) => primitive.t === "text",
      );

      expect(plan.height, kind).toBeGreaterThan(plan.width);
      expect(plan.height, kind).toBeLessThanOrEqual(1024);
      expect(plan.width, kind).toBeLessThanOrEqual(1024);

      const outerFrame = plan.primitives[0];
      expect(outerFrame?.t, kind).toBe("rect");
      if (outerFrame?.t === "rect") {
        expect(outerFrame.x, kind).toBe(0);
        expect(outerFrame.y, kind).toBe(0);
        expect(outerFrame.w, kind).toBe(plan.width);
        expect(outerFrame.h, kind).toBe(plan.height);
      }

      expect(textPrimitive, kind).toBeDefined();
      if (textPrimitive?.t === "text") {
        expect(textPrimitive.text).toBe("Scan for menu");
        expect(textPrimitive.anchor).toBe("middle");
        expect(textPrimitive.fill).toBe("#b5431a");
        expect(textPrimitive.x).toBeCloseTo(plan.width / 2, 5);
        expect(textPrimitive.y).toBeGreaterThan(
          offsetY + qrCoreSize,
        );
        expect(textPrimitive.fontSize).toBeGreaterThanOrEqual(8);
      }
    }
  });

  it("ignores empty frame labels and shrinks long labels to fit", () => {
    const empty = planFor({ kind: "card", label: "   " });
    expect(
      empty.primitives.some((primitive) => primitive.t === "text"),
    ).toBe(false);

    const shortPlan = planFor({ kind: "card", label: "Scan" });
    const longPlan = planFor({
      kind: "card",
      label:
        "Scan here for the full restaurant menu, daily specials, and seasonal drinks",
    });
    const shortText = shortPlan.primitives.find(
      (primitive) => primitive.t === "text",
    );
    const longText = longPlan.primitives.find(
      (primitive) => primitive.t === "text",
    );

    expect(shortText?.t).toBe("text");
    expect(longText?.t).toBe("text");
    if (shortText?.t === "text" && longText?.t === "text") {
      expect(longText.fontSize).toBeLessThan(shortText.fontSize);
      expect(longText.fontSize).toBeGreaterThanOrEqual(8);
    }
  });

  it("shifts logo clearing and QR modules inside framed layouts", () => {
    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({
      frame: { kind: "card", label: "Scan me" },
      logo: {
        dataUrl: "data:image/png;base64,iVBORw0KGgo=",
        scale: 0.2,
        padding: 0.75,
        shape: "rounded",
      },
    });
    const plan = buildRenderPlan(qr, settings);
    const image = plan.primitives.find((primitive) => primitive.t === "image");

    expect(image?.t).toBe("image");
    if (image?.t === "image") {
      expect(Math.abs(image.x + image.w / 2 - plan.width / 2)).toBeLessThanOrEqual(1);
      const matrixTop = (plan.width - plan.cellSize * (plan.moduleCount + 8)) / 2 + 4 * plan.cellSize;
      const matrixSize = plan.moduleCount * plan.cellSize;
      expect(
        Math.abs(image.y + image.h / 2 - (matrixTop + matrixSize / 2)),
      ).toBeLessThanOrEqual(1);
    }
  });
});
