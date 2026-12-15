import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS } from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { buildRenderPlan } from "@/lib/render/plan";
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
