import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import {
  PROOF_WATERMARK_SUBTITLE,
  PROOF_WATERMARK_TITLE,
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
      grain: 0.5,
    });
    const plan = buildRenderPlan(qr, settings);
    const markup = buildSvgMarkup(plan);

    expect(markup.startsWith("<svg xmlns=\"http://www.w3.org/2000/svg\"")).toBe(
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

  it("omits raster grain so output matches a grain-free plan", () => {
    const qr = createQrCode(PAYLOAD);
    const grainPlan = buildRenderPlan(
      qr,
      makeSettings({
        grain: 0.8,
        moduleShape: "hatch",
        fill: { kind: "solid", colors: ["#141414"] },
        background: { kind: "solid", colors: ["#f4efe6"] },
      }),
    );
    const cleanPlan = buildRenderPlan(
      qr,
      makeSettings({
        grain: 0,
        moduleShape: "hatch",
        fill: { kind: "solid", colors: ["#141414"] },
        background: { kind: "solid", colors: ["#f4efe6"] },
      }),
    );

    const grainMarkup = buildSvgMarkup(grainPlan);
    const cleanMarkup = buildSvgMarkup(cleanPlan);

    expect(grainMarkup).toBe(cleanMarkup);
    expect(grainMarkup).not.toContain("feTurbulence");
    expect(grainMarkup).toContain("<path");
  });

  it("adds a proof-only watermark band without changing the QR area", () => {
    const qr = createQrCode(PAYLOAD);
    const settings = makeSettings({ size: 800 });
    const cleanPlan = buildRenderPlan(qr, settings);
    const proofPlan = buildRenderPlan(qr, settings, { proofWatermark: true });
    const trailingPrimitives = proofPlan.primitives.slice(-3);

    expect(proofPlan.width).toBe(cleanPlan.width);
    expect(proofPlan.height).toBeGreaterThan(cleanPlan.height);
    expect(proofPlan.qrBox).toEqual(cleanPlan.qrBox);
    expect(proofPlan.primitives.slice(0, cleanPlan.primitives.length)).toEqual(
      cleanPlan.primitives,
    );
    expect(trailingPrimitives.map((primitive) => primitive.t)).toEqual([
      "rect",
      "text",
      "text",
    ]);

    const band = trailingPrimitives[0];
    expect(band?.t).toBe("rect");
    if (band?.t === "rect") {
      expect(band.y).toBe(cleanPlan.height);
      expect(band.w).toBe(cleanPlan.width);
      expect(band.h).toBe(proofPlan.height - cleanPlan.height);
    }

    const markup = buildSvgMarkup(proofPlan);
    expect(markup).toContain(PROOF_WATERMARK_TITLE);
    expect(markup).toContain(PROOF_WATERMARK_SUBTITLE);
    expect(markup).toContain(`height="${proofPlan.height}"`);
  });

  it("serializes the free preview watermark with rotation and opacity", () => {
    const qr = createQrCode(PAYLOAD);
    const plan = buildRenderPlan(
      qr,
      makeSettings({ size: 800 }),
      { previewWatermark: true },
    );
    const watermarkTexts = plan.primitives.filter(
      (primitive) => primitive.t === "text" && primitive.text === "Qora",
    );

    expect(watermarkTexts.length).toBe(15);
    expect(watermarkTexts.every((primitive) => primitive.t === "text")).toBe(
      true,
    );
    expect(plan.qrBox).toEqual(buildRenderPlan(qr, makeSettings({ size: 800 })).qrBox);

    const markup = buildSvgMarkup(plan);
    expect(markup).toContain("rotate(-27");
    expect(markup).toContain('opacity="0.32"');
    expect(markup).toContain('opacity="0.4"');
  });

  it("embeds logo images with clip paths", () => {
    const qr = createQrCode(PAYLOAD);
    const plan = buildRenderPlan(
      qr,
      makeSettings({
        logo: {
          dataUrl: "data:image/png;base64,iVBORw0KGgo=",
          scale: 0.2,
          padding: 0.75,
          shape: "circle",
        },
      }),
    );
    const markup = buildSvgMarkup(plan);

    expect(markup).toContain("<clipPath");
    expect(markup).toContain(
      'href="data:image/png;base64,iVBORw0KGgo="',
    );
    expect(markup).toContain('preserveAspectRatio="xMidYMid slice"');
  });
});
