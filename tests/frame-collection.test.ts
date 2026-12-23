import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/lib/contrast";
import {
  FRAME_COLLECTION,
  getFrameCollectionDesign,
} from "@/lib/frame-collection";
import { FRAME_KINDS } from "@/lib/frame-kinds";
import { DEFAULT_SETTINGS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import {
  addCollectionFrameBase,
  type CollectionFrameLayout,
} from "@/lib/render/frames";
import { buildRenderPlan, type RenderPrimitive } from "@/lib/render/plan";
import { parseSettingsFromSearch, serializeSettingsToSearch } from "@/lib/url-state";
import type { FrameOptions } from "@/types";

const PAYLOAD = "https://qrstudio.in/menu";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function primitiveBox(primitive: RenderPrimitive): Box | null {
  if (primitive.t === "rect") {
    return { x: primitive.x, y: primitive.y, w: primitive.w, h: primitive.h };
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

  return null;
}

function boxesIntersect(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function boxContains(outer: Box, inner: Box): boolean {
  return (
    outer.x <= inner.x + 0.01 &&
    outer.y <= inner.y + 0.01 &&
    outer.x + outer.w >= inner.x + inner.w - 0.01 &&
    outer.y + outer.h >= inner.y + inner.h - 0.01
  );
}

function layoutFor(design: (typeof FRAME_COLLECTION)[number]): {
  layout: CollectionFrameLayout;
  qrBox: Box;
} {
  const cellSize = 20;
  const totalModules = 37;
  const width = cellSize * (totalModules + design.spacing.side * 2);
  const height = cellSize * (totalModules + design.spacing.top + design.spacing.bottom);
  const offsetX = Math.round(cellSize * design.spacing.side);
  const offsetY = Math.round(cellSize * design.spacing.top);
  const qrCoreSize = cellSize * totalModules;

  return {
    layout: { cellSize, width, height, qrCoreSize, offsetX, offsetY },
    qrBox: { x: offsetX, y: offsetY, w: qrCoreSize, h: qrCoreSize },
  };
}

describe("unified frame collection", () => {
  it("registers 17 unique programmatic designs with readable defaults", () => {
    expect(FRAME_COLLECTION).toHaveLength(17);
    expect(new Set(FRAME_COLLECTION.map((design) => design.id)).size).toBe(17);

    for (const design of FRAME_COLLECTION) {
      expect(getFrameCollectionDesign(design.id)).toBe(design);
      expect(FRAME_KINDS).toContain(design.id);
      expect(design.defaultLabel.length).toBeGreaterThan(0);
      expect(design.defaultLabel.length).toBeLessThanOrEqual(60);
      expect(design.spacing.side).toBeGreaterThan(0);
      expect(design.spacing.top).toBeGreaterThan(0);
      expect(design.spacing.bottom).toBeGreaterThan(0);
      expect(
        contrastRatio(design.labelColor, design.palette.soft),
        `${design.id} label contrast`,
      ).toBeGreaterThanOrEqual(4);
    }

    expect(getFrameCollectionDesign("none")).toBeUndefined();
    expect(getFrameCollectionDesign("card")).toBeUndefined();
  });

  it("keeps every collection motif outside the QR quiet zone", () => {
    for (const design of FRAME_COLLECTION) {
      const { layout, qrBox } = layoutFor(design);
      const primitives: RenderPrimitive[] = [];
      addCollectionFrameBase(primitives, design, layout, DEFAULT_SETTINGS);

      expect(primitives.length, design.id).toBeGreaterThan(4);

      const motifPrimitives = primitives.filter((primitive) => {
        if (primitive.t !== "rect") {
          return true;
        }
        const box = primitiveBox(primitive);
        return !box || !boxContains(box, qrBox);
      });

      for (const primitive of motifPrimitives) {
        const box = primitiveBox(primitive);
        if (!box) {
          continue;
        }
        expect(
          boxesIntersect(box, qrBox),
          `${design.id}: ${primitive.t} intrudes into the QR quiet zone`,
        ).toBe(false);
      }
    }
  });

  it("applies collection spacing, palettes, and default labels in render plans", () => {
    const qr = createQrCode(PAYLOAD);

    for (const design of FRAME_COLLECTION) {
      const frame: FrameOptions = { kind: design.id, label: design.defaultLabel };
      const plan = buildRenderPlan(qr, {
        ...DEFAULT_SETTINGS,
        text: PAYLOAD,
        size: 1024,
        grain: 0,
        frame,
      });

      const outer = plan.primitives[0];
      expect(outer?.t, design.id).toBe("rect");
      if (outer?.t === "rect") {
        expect(outer.fill.kind, design.id).toBe("gradient");
        if (outer.fill.kind === "gradient") {
          expect(outer.fill.colors, design.id).toEqual([
            design.palette.outer,
            design.palette.outerAlt,
          ]);
        }
      }

      expect(plan.qrBox.x, design.id).toBe(
        Math.round(plan.cellSize * design.spacing.side),
      );
      expect(plan.qrBox.y, design.id).toBe(
        Math.round(plan.cellSize * design.spacing.top),
      );
      expect(plan.width, design.id).toBeGreaterThan(plan.qrBox.width);
      expect(plan.height, design.id).toBeGreaterThan(plan.qrBox.height);

      const text = plan.primitives.find((primitive) => primitive.t === "text");
      expect(text?.t, design.id).toBe("text");
      if (text?.t === "text") {
        expect(text.text, design.id).toBe(design.defaultLabel);
        expect(text.fill, design.id).toBe(design.labelColor);
        expect(text.fontWeight, design.id).toBe(700);
      }
    }
  });

  it("round-trips collection frame kinds through URL state", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      frame: {
        kind: "cat-dream" as const,
        label: "Scan for treats",
        labelColor: "#123456",
      },
    };
    const query = serializeSettingsToSearch(settings);
    const parsed = parseSettingsFromSearch(query);

    expect(parsed.found).toBe(true);
    expect(parsed.settings.frame).toEqual(settings.frame);
  });
});
