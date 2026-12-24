import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import {
  WATERMARK_BRAND_LABEL,
  buildRenderPlan,
} from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import type { StyleSettings } from "@/types";

const PAYLOAD = "https://qrstudio.in/menu";

function makeSettings(patch: Partial<StyleSettings>): StyleSettings {
  return {
    ...DEFAULT_SETTINGS,
    text: PAYLOAD,
    size: 512,
    ...patch,
  };
}

describe("SVG serialization", () => {
  it("serializes framed gradient plans with dimensions, defs, and escaped text", () => {
    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({
      fill: { kind: "gradient", colors: ["#1b3a8c", "#3e6fd0"], angle: 45 },
      frame: {
        kind: "ticket",
        label: "Scan <&> menu",
        labelColor: "#123456",
      },
    });
    const plan = buildRenderPlan(qr, settings);
    const markup = buildSvgMarkup(plan);

    expect(markup.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(
      true,
    );
    expect(markup).toContain(
      `width="${plan.width}" height="${plan.height}" viewBox="0 0 ${plan.width} ${plan.height}"`,
    );
    expect(markup).toContain("<defs>");
    expect(markup).toContain("<linearGradient");
    expect(markup).toContain('gradientUnits="userSpaceOnUse"');
    expect(markup.match(/<linearGradient/g)?.length).toBe(1);
    expect(markup).toContain(">Scan &lt;&amp;&gt; menu</text>");
    expect(markup).toContain('fill="#123456"');
    expect(markup).toContain("<rect");
    expect(markup).toContain("<circle");
    expect(markup.endsWith("</svg>")).toBe(true);
  });

  it("serializes shape and artistic styles as vector primitives", () => {
    const qr = createQrCode(PAYLOAD);
    const classic = buildRenderPlan(
      qr,
      makeSettings({
        moduleShape: "square",
        finderShape: "square",
        fill: { kind: "solid", colors: ["#141414"] },
        background: { kind: "solid", colors: ["#f4efe6"] },
      }),
    );
    const artistic = buildRenderPlan(
      qr,
      makeSettings({
        artisticStyle: "ink",
        fill: { kind: "solid", colors: ["#141414"] },
        background: { kind: "solid", colors: ["#f4efe6"] },
      }),
    );

    const classicMarkup = buildSvgMarkup(classic);
    const artisticMarkup = buildSvgMarkup(artistic);

    expect(classicMarkup).not.toContain("feTurbulence");
    expect(artisticMarkup).not.toContain("feTurbulence");
    expect(artisticMarkup).toContain("<path");
  });

  it("serializes the corner watermark within the QR area", () => {
    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({ size: 800 });
    const cleanPlan = buildRenderPlan(qr, settings);
    const plan = buildRenderPlan(qr, settings, { watermark: true });
    const trailingPrimitives = plan.primitives.slice(-3);

    expect(plan.width).toBe(cleanPlan.width);
    expect(plan.height).toBe(cleanPlan.height);
    expect(plan.qrBox).toEqual(cleanPlan.qrBox);
    expect(plan.primitives.slice(0, cleanPlan.primitives.length)).toEqual(
      cleanPlan.primitives,
    );
    expect(trailingPrimitives.map((primitive) => primitive.t)).toEqual([
      "rect",
      "image",
      "text",
    ]);

    const markup = buildSvgMarkup(plan);
    expect(markup).toContain(WATERMARK_BRAND_LABEL);
    expect(markup).toContain("/brand/qora-mark.png");
    expect(markup).toContain(`height="${plan.height}"`);
  });
});
