import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import {
  buildRenderPlan,
  type RenderPrimitive,
  type RenderPlan,
} from "@/lib/render/plan";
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

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function boxesIntersect(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function boxInside(inner: Box, outer: Box): boolean {
  return (
    inner.x >= outer.x - 0.01 &&
    inner.y >= outer.y - 0.01 &&
    inner.x + inner.w <= outer.x + outer.w + 0.01 &&
    inner.y + inner.h <= outer.y + outer.h + 0.01
  );
}

function qrBoxAsBox(plan: RenderPlan): Box {
  return {
    x: plan.qrBox.x,
    y: plan.qrBox.y,
    w: plan.qrBox.width,
    h: plan.qrBox.height,
  };
}

function primitiveBox(primitive: RenderPrimitive): Box | null {
  if (primitive.t === "rect") {
    return {
      x: primitive.x,
      y: primitive.y,
      w: primitive.w,
      h: primitive.h,
    };
  }

  if (primitive.t === "circle") {
    return {
      x: primitive.cx - primitive.r,
      y: primitive.cy - primitive.r,
      w: primitive.r * 2,
      h: primitive.r * 2,
    };
  }

  if (primitive.t === "path") {
    const tokens = primitive.d.match(/[MLZ]|-?\d+(?:\.\d+)?/g) ?? [];
    const points: { x: number; y: number }[] = [];
    for (let index = 0; index < tokens.length; index += 1) {
      const token = tokens[index];
      if (token === "M" || token === "L" || token === "Z") {
        continue;
      }
      points.push({ x: Number(token), y: Number(tokens[index + 1]) });
      index += 1;
    }
    if (points.length === 0) {
      return null;
    }
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    return {
      x: minX,
      y: minY,
      w: Math.max(...xs) - minX,
      h: Math.max(...ys) - minY,
    };
  }

  if (primitive.t === "text") {
    const width = primitive.text.length * primitive.fontSize * 0.58;
    return {
      x:
        primitive.anchor === "middle"
          ? primitive.x - width / 2
          : primitive.x,
      y: primitive.y - primitive.fontSize / 2,
      w: width,
      h: primitive.fontSize,
    };
  }

  return null;
}

function expectQuietZoneRespected(plan: RenderPlan, label: string) {
  const matrixInset = plan.qrBox.quietZone * plan.cellSize;
  const matrixBox: Box = {
    x: plan.qrBox.x + matrixInset,
    y: plan.qrBox.y + matrixInset,
    w: plan.qrBox.width - matrixInset * 2,
    h: plan.qrBox.height - matrixInset * 2,
  };
  const backgroundPrimitives = plan.primitives.filter(
    (primitive) =>
      primitive.t === "rect" &&
      primitive.w * primitive.h >= plan.width * plan.height * 0.7,
  );

  const qrBox = qrBoxAsBox(plan);

  for (const primitive of plan.primitives) {
    if (
      primitive.t === "grain" ||
      primitive.t === "image" ||
      backgroundPrimitives.includes(primitive)
    ) {
      continue;
    }

    const box = primitiveBox(primitive);
    if (!box || !boxesIntersect(box, qrBox)) {
      continue;
    }

    expect(
      boxInside(box, matrixBox),
      `${label}: ${primitive.t} intrudes into the quiet zone`,
    ).toBe(true);
  }
}

describe("frame rendering", () => {
  it("keeps no-frame plans square, text-free, and fully quiet-zoned", () => {
    const plan = planFor({ kind: "none", label: "Scan me" });

    expect(plan.width).toBe(plan.size);
    expect(plan.height).toBe(plan.size);
    expect(plan.size).toBeLessThanOrEqual(1024);
    expect(plan.qrBox).toEqual({
      x: 0,
      y: 0,
      width: plan.width,
      height: plan.height,
      quietZone: 4,
    });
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
      const textPrimitive = plan.primitives.find(
        (primitive) => primitive.t === "text",
      );

      expect(plan.height, kind).toBeGreaterThan(plan.width);
      expect(plan.height, kind).toBeLessThanOrEqual(1024);
      expect(plan.width, kind).toBeLessThanOrEqual(1024);
      expect(plan.qrBox.width, kind).toBe(
        plan.cellSize * (plan.moduleCount + plan.qrBox.quietZone * 2),
      );
      expect(
        Math.abs(plan.qrBox.x * 2 + plan.qrBox.width - plan.width),
        kind,
      ).toBeLessThanOrEqual(1);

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
          plan.qrBox.y + plan.qrBox.height,
        );
        expect(textPrimitive.fontSize).toBeGreaterThanOrEqual(8);
      }

      expectQuietZoneRespected(plan, kind);
    }
  });

  it("builds distinct counter-card, table-tent, and sticker print layouts", () => {
    const counterCard = planFor({
      kind: "counter-card",
      label: "Loved it? Leave a review",
      labelColor: "#123456",
    });
    const tableTent = planFor({
      kind: "table-tent",
      label: "Scan for menu",
      labelColor: "#123456",
    });
    const sticker = planFor({
      kind: "sticker",
      label: "Scan my links",
      labelColor: "#123456",
    });

    expect(counterCard.height).toBeGreaterThan(counterCard.width);
    expect(tableTent.width).toBeGreaterThan(tableTent.height);
    expect(Math.abs(sticker.width - sticker.height)).toBeLessThanOrEqual(
      sticker.cellSize * 2,
    );

    for (const [kind, plan] of [
      ["counter-card", counterCard],
      ["table-tent", tableTent],
      ["sticker", sticker],
    ] as const) {
      expect(plan.width, kind).toBeLessThanOrEqual(1024);
      expect(plan.height, kind).toBeLessThanOrEqual(1024);
      expect(plan.cellSize, kind).toBeGreaterThanOrEqual(1);
      expect(
        plan.primitives.filter((primitive) => primitive.t === "text"),
        kind,
      ).toHaveLength(1);
      const label = plan.primitives.find(
        (primitive) => primitive.t === "text",
      );
      if (label?.t === "text") {
        expect(label.fontWeight, kind).toBe(700);
        expect(label.fill, kind).toBe("#123456");
        expect(label.y - label.fontSize / 2, kind).toBeGreaterThan(
          plan.qrBox.y + plan.qrBox.height,
        );
        expect(label.fontSize, kind).toBeGreaterThanOrEqual(8);
      }
      expectQuietZoneRespected(plan, kind);
    }

    expect(
      counterCard.primitives.some(
        (primitive) => primitive.t === "path",
      ),
    ).toBe(false);
    expect(
      tableTent.primitives.some((primitive) => primitive.t === "path"),
    ).toBe(true);
    const stickerKeyline = sticker.primitives.filter((primitive) => {
      if (primitive.t !== "rect") {
        return false;
      }
      if (primitive.w * primitive.h >= sticker.width * sticker.height * 0.5) {
        return false;
      }
      const box = primitiveBox(primitive);
      return box !== null && !boxesIntersect(box, qrBoxAsBox(sticker));
    });
    expect(stickerKeyline.length).toBeGreaterThanOrEqual(4);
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
