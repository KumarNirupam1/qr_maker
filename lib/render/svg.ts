import type { RenderPlan } from "@/lib/render/plan";
import type { Fill } from "@/types";

const FALLBACK_COLOR = "#000000";

export const SVG_GRAIN_NOTICE =
  "Vector SVG omits the raster paper grain layer so shapes stay editable.";

function escapeXml(value: string): string {
  return value.replace(/[<>&"']/g, (character) => {
    switch (character) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case '"':
        return "&quot;";
      case "'":
        return "&apos;";
      default:
        return character;
    }
  });
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return "0";
  }

  return String(Math.round(value * 1000) / 1000);
}

function fillSignature(fill: Fill): string {
  return `${fill.kind}:${fill.colors.join(",")}:${fill.angle ?? 0}`;
}

export function buildSvgMarkup(plan: RenderPlan): string {
  const gradientIds = new Map<string, string>();
  const gradientDefs: string[] = [];
  const clipDefs: string[] = [];
  let clipCount = 0;

  function resolveFillDef(fill: Fill): string {
    if (fill.kind === "solid" || fill.colors.length < 2) {
      return fill.colors[0] ?? FALLBACK_COLOR;
    }

    const signature = fillSignature(fill);
    const existing = gradientIds.get(signature);
    if (existing) {
      return `url(#${existing})`;
    }

    const id = `gradient-${gradientIds.size + 1}`;
    gradientIds.set(signature, id);

    const angle = ((fill.angle ?? 45) * Math.PI) / 180;
    const directionX = Math.cos(angle);
    const directionY = Math.sin(angle);
    const length =
      Math.abs(plan.width * directionX) + Math.abs(plan.height * directionY);
    const centerX = plan.width / 2;
    const centerY = plan.height / 2;
    const x1 = centerX - (directionX * length) / 2;
    const y1 = centerY - (directionY * length) / 2;
    const x2 = centerX + (directionX * length) / 2;
    const y2 = centerY + (directionY * length) / 2;
    const stops = fill.colors
      .map(
        (color, index) =>
          `<stop offset="${formatNumber(index / (fill.colors.length - 1))}" stop-color="${escapeXml(color)}"/>`,
      )
      .join("");

    gradientDefs.push(
      `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${formatNumber(x1)}" y1="${formatNumber(y1)}" x2="${formatNumber(x2)}" y2="${formatNumber(y2)}">${stops}</linearGradient>`,
    );

    return `url(#${id})`;
  }

  const backgroundFill = resolveFillDef(plan.background);
  const background = `<rect x="0" y="0" width="${formatNumber(plan.width)}" height="${formatNumber(plan.height)}" fill="${escapeXml(backgroundFill)}"/>`;
  const elements: string[] = [];

  for (const primitive of plan.primitives) {
    if (primitive.t === "grain") {
      continue;
    }

    if (primitive.t === "rect") {
      const radius =
        primitive.radius && primitive.radius > 0
          ? ` rx="${formatNumber(primitive.radius)}" ry="${formatNumber(primitive.radius)}"`
          : "";
      elements.push(
        `<rect x="${formatNumber(primitive.x)}" y="${formatNumber(primitive.y)}" width="${formatNumber(primitive.w)}" height="${formatNumber(primitive.h)}"${radius} fill="${escapeXml(resolveFillDef(primitive.fill))}"/>`,
      );
      continue;
    }

    if (primitive.t === "circle") {
      elements.push(
        `<circle cx="${formatNumber(primitive.cx)}" cy="${formatNumber(primitive.cy)}" r="${formatNumber(primitive.r)}" fill="${escapeXml(resolveFillDef(primitive.fill))}"/>`,
      );
      continue;
    }

    if (primitive.t === "path") {
      elements.push(
        `<path d="${escapeXml(primitive.d)}" fill="${escapeXml(resolveFillDef(primitive.fill))}"/>`,
      );
      continue;
    }

    if (primitive.t === "text") {
      const rotation = primitive.rotation
        ? ` transform="rotate(${formatNumber(primitive.rotation)} ${formatNumber(primitive.x)} ${formatNumber(primitive.y)})"`
        : "";
      const opacity = primitive.opacity === undefined ? "" : ` opacity="${formatNumber(primitive.opacity)}"`;
      elements.push(
        `<text x="${formatNumber(primitive.x)}" y="${formatNumber(primitive.y)}" text-anchor="${primitive.anchor}" dominant-baseline="central" font-family="${escapeXml(primitive.fontFamily)}" font-size="${formatNumber(primitive.fontSize)}" font-weight="${formatNumber(primitive.fontWeight)}" fill="${escapeXml(primitive.fill)}"${rotation}${opacity}>${escapeXml(primitive.text)}</text>`,
      );
      continue;
    }

    if (primitive.t === "image") {
      let clipAttribute = "";

      if (primitive.clip !== "square") {
        clipCount += 1;
        const clipId = `clip-${clipCount}`;

        if (primitive.clip === "circle") {
          const radius = Math.min(primitive.w, primitive.h) / 2;
          clipDefs.push(
            `<clipPath id="${clipId}"><circle cx="${formatNumber(primitive.x + primitive.w / 2)}" cy="${formatNumber(primitive.y + primitive.h / 2)}" r="${formatNumber(radius)}"/></clipPath>`,
          );
        } else {
          clipDefs.push(
            `<clipPath id="${clipId}"><rect x="${formatNumber(primitive.x)}" y="${formatNumber(primitive.y)}" width="${formatNumber(primitive.w)}" height="${formatNumber(primitive.h)}" rx="${formatNumber(primitive.radius ?? primitive.w * 0.16)}" ry="${formatNumber(primitive.radius ?? primitive.w * 0.16)}"/></clipPath>`,
          );
        }

        clipAttribute = ` clip-path="url(#${clipId})"`;
      }

      elements.push(
        `<image href="${escapeXml(primitive.dataUrl)}" x="${formatNumber(primitive.x)}" y="${formatNumber(primitive.y)}" width="${formatNumber(primitive.w)}" height="${formatNumber(primitive.h)}" preserveAspectRatio="xMidYMid slice"${clipAttribute}${primitive.opacity === undefined ? "" : ` opacity="${formatNumber(primitive.opacity)}"`}/>`,
      );
    }
  }

  const defs = [...gradientDefs, ...clipDefs];
  const defsMarkup =
    defs.length > 0 ? `<defs>${defs.join("")}</defs>` : "";

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${formatNumber(plan.width)}" height="${formatNumber(plan.height)}" viewBox="0 0 ${formatNumber(plan.width)} ${formatNumber(plan.height)}">`,
    defsMarkup,
    background,
    ...elements,
    "</svg>",
  ].join("");
}

export function downloadSvg(
  svgMarkup: string,
  filename = "qr-studio.svg",
): void {
  const blob = new Blob([svgMarkup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
