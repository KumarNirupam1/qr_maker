import type { FrameCollectionDesign } from "@/lib/frame-collection";
import type { RenderPrimitive } from "@/lib/render/plan";
import type { Fill, StyleSettings } from "@/types";

export interface CollectionFrameLayout {
  cellSize: number;
  width: number;
  height: number;
  qrCoreSize: number;
  offsetX: number;
  offsetY: number;
}

type Point = readonly [number, number];
type FillInput = string | Fill;

const solid = (color: string): Fill => ({ kind: "solid", colors: [color] });
const fillOf = (fill: FillInput): Fill =>
  typeof fill === "string" ? solid(fill) : fill;
const round = (value: number) => Math.round(value * 100) / 100;

function addRect(
  primitives: RenderPrimitive[],
  x: number,
  y: number,
  w: number,
  h: number,
  fill: FillInput,
  radius?: number,
) {
  if (w <= 0 || h <= 0) return;
  primitives.push({
    t: "rect",
    x,
    y,
    w,
    h,
    radius,
    fill: fillOf(fill),
  });
}

function addCircle(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  r: number,
  fill: FillInput,
) {
  if (r <= 0) return;
  primitives.push({ t: "circle", cx, cy, r, fill: fillOf(fill) });
}

function addPolygon(
  primitives: RenderPrimitive[],
  points: readonly Point[],
  fill: FillInput,
) {
  if (points.length < 3) return;
  const d =
    points
      .map(
        ([x, y], index) =>
          `${index === 0 ? "M" : "L"} ${round(x)} ${round(y)}`,
      )
      .join(" ") + " Z";
  primitives.push({ t: "path", d, fill: fillOf(fill) });
}

function rotatePoint(
  x: number,
  y: number,
  cx: number,
  cy: number,
  angle: number,
): Point {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
}

function addSparkle(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  radius: number,
  color: string,
  rotation = 0,
) {
  const points: Point[] = [];
  for (let index = 0; index < 8; index += 1) {
    const angle = rotation + (index * Math.PI) / 4;
    const r = index % 2 === 0 ? radius : radius * 0.34;
    points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
  }
  addPolygon(primitives, points, color);
}

function addDiamond(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
) {
  addPolygon(
    primitives,
    [
      [cx, cy - ry],
      [cx + rx, cy],
      [cx, cy + ry],
      [cx - rx, cy],
    ],
    color,
  );
}

function addLeaf(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  w: number,
  h: number,
  rotation: number,
  color: string,
) {
  const raw: Point[] = [
    [cx, cy - h / 2],
    [cx + w * 0.42, cy - h * 0.18],
    [cx + w * 0.5, cy + h * 0.08],
    [cx, cy + h / 2],
    [cx - w * 0.5, cy + h * 0.08],
    [cx - w * 0.42, cy - h * 0.18],
  ];
  addPolygon(
    primitives,
    raw.map(([x, y]) => rotatePoint(x, y, cx, cy, rotation)),
    color,
  );
}

function addFlower(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  radius: number,
  petalColor: string,
  centerColor: string,
  petals = 5,
) {
  for (let index = 0; index < petals; index += 1) {
    const angle = (index * Math.PI * 2) / petals - Math.PI / 2;
    addCircle(
      primitives,
      cx + Math.cos(angle) * radius * 0.64,
      cy + Math.sin(angle) * radius * 0.64,
      radius * 0.46,
      petalColor,
    );
  }
  addCircle(primitives, cx, cy, radius * 0.36, centerColor);
}

function addCloud(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  scale: number,
  color: string,
) {
  addCircle(primitives, cx - scale * 0.7, cy + scale * 0.1, scale * 0.55, color);
  addCircle(primitives, cx, cy - scale * 0.12, scale * 0.72, color);
  addCircle(primitives, cx + scale * 0.75, cy + scale * 0.08, scale * 0.5, color);
  addRect(
    primitives,
    cx - scale * 1.12,
    cy + scale * 0.08,
    scale * 2.35,
    scale * 0.62,
    color,
    scale * 0.31,
  );
}

function addWaveBand(
  primitives: RenderPrimitive[],
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  crests = 4,
) {
  if (w <= 0 || h <= 0) return;
  const points: Point[] = [[x, y + h], [x, y + h * 0.55]];
  const step = w / (crests * 2);
  for (let index = 0; index < crests; index += 1) {
    const sx = x + index * step * 2;
    points.push([sx + step * 0.5, y + h * 0.16]);
    points.push([sx + step * 1.5, y + h * 0.52]);
  }
  points.push([x + w, y + h * 0.62], [x + w, y + h]);
  addPolygon(primitives, points, color);
}

function addMiniCat(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  size: number,
  faceColor: string,
  inkColor: string,
  earColor: string,
) {
  addPolygon(
    primitives,
    [
      [cx - size * 0.72, cy - size * 0.3],
      [cx - size * 0.56, cy - size * 0.95],
      [cx - size * 0.18, cy - size * 0.5],
    ],
    faceColor,
  );
  addPolygon(
    primitives,
    [
      [cx + size * 0.72, cy - size * 0.3],
      [cx + size * 0.56, cy - size * 0.95],
      [cx + size * 0.18, cy - size * 0.5],
    ],
    faceColor,
  );
  addPolygon(
    primitives,
    [
      [cx - size * 0.56, cy - size * 0.42],
      [cx - size * 0.49, cy - size * 0.7],
      [cx - size * 0.3, cy - size * 0.47],
    ],
    earColor,
  );
  addPolygon(
    primitives,
    [
      [cx + size * 0.56, cy - size * 0.42],
      [cx + size * 0.49, cy - size * 0.7],
      [cx + size * 0.3, cy - size * 0.47],
    ],
    earColor,
  );
  addCircle(primitives, cx, cy, size * 0.68, faceColor);
  addCircle(primitives, cx - size * 0.25, cy - size * 0.05, size * 0.075, inkColor);
  addCircle(primitives, cx + size * 0.25, cy - size * 0.05, size * 0.075, inkColor);
  addDiamond(primitives, cx, cy + size * 0.14, size * 0.07, size * 0.055, inkColor);
  addWaveBand(
    primitives,
    cx - size * 0.18,
    cy + size * 0.18,
    size * 0.36,
    size * 0.12,
    inkColor,
    2,
  );
}

function addLantern(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  radius: number,
  color: string,
  capColor: string,
) {
  addRect(
    primitives,
    cx - radius * 0.35,
    cy - radius * 1.25,
    radius * 0.7,
    radius * 0.32,
    capColor,
    radius * 0.1,
  );
  addCircle(primitives, cx, cy, radius, color);
  addRect(
    primitives,
    cx - radius * 0.35,
    cy + radius * 0.93,
    radius * 0.7,
    radius * 0.32,
    capColor,
    radius * 0.1,
  );
}

function addFirework(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  radius: number,
  color: string,
  rays = 10,
) {
  for (let index = 0; index < rays; index += 1) {
    const angle = (index * Math.PI * 2) / rays;
    const inner = radius * 0.32;
    const outer = radius * (index % 2 === 0 ? 1 : 0.76);
    addPolygon(
      primitives,
      [
        [
          cx + Math.cos(angle - 0.06) * inner,
          cy + Math.sin(angle - 0.06) * inner,
        ],
        [cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer],
        [
          cx + Math.cos(angle + 0.06) * inner,
          cy + Math.sin(angle + 0.06) * inner,
        ],
      ],
      color,
    );
  }
  addCircle(primitives, cx, cy, radius * 0.12, color);
}

function addKoi(
  primitives: RenderPrimitive[],
  cx: number,
  cy: number,
  length: number,
  angle: number,
  bodyColor: string,
  spotColor: string,
) {
  const raw: Point[] = [
    [cx, cy - length * 0.34],
    [cx + length * 0.42, cy - length * 0.08],
    [cx + length * 0.24, cy],
    [cx + length * 0.52, cy + length * 0.3],
    [cx + length * 0.16, cy + length * 0.34],
    [cx - length * 0.48, cy + length * 0.08],
    [cx - length * 0.3, cy],
    [cx - length * 0.5, cy - length * 0.28],
  ];
  addPolygon(
    primitives,
    raw.map(([x, y]) => rotatePoint(x, y, cx, cy, angle)),
    bodyColor,
  );
  addCircle(
    primitives,
    cx + Math.cos(angle) * length * 0.06,
    cy + Math.sin(angle) * length * 0.06,
    length * 0.14,
    spotColor,
  );
  addCircle(
    primitives,
    cx - Math.cos(angle) * length * 0.18,
    cy - Math.sin(angle) * length * 0.14,
    length * 0.1,
    spotColor,
  );
}

interface MotifGeometry {
  width: number;
  height: number;
  cell: number;
  qrBottom: number;
  panelX: number;
  panelY: number;
  panelW: number;
  panelH: number;
  topY: number;
  leftX: number;
  rightX: number;
  sideTop: number;
  sideBottom: number;
}

function addMotif(
  primitives: RenderPrimitive[],
  design: FrameCollectionDesign,
  geometry: MotifGeometry,
) {
  const p = design.palette;
  const { width, height, cell, topY, leftX, rightX, sideTop, sideBottom } =
    geometry;

  switch (design.motif) {
    case "cat-dream": {
      addMiniCat(primitives, width / 2, topY * 0.62, cell * 1.55, p.accent, p.ink, p.outerAlt);
      addCircle(primitives, leftX * 0.82, height - cell * 1.4, cell * 0.72, p.accent);
      addCircle(primitives, width - leftX * 0.82, height - cell * 1.4, cell * 0.72, p.accent);
      for (let index = 0; index < 3; index += 1) {
        addCircle(primitives, leftX * 0.62 + index * cell * 0.36, height - cell * 1.58, cell * 0.2, p.soft);
        addCircle(primitives, width - leftX * 0.62 - index * cell * 0.36, height - cell * 1.58, cell * 0.2, p.soft);
      }
      addSparkle(primitives, leftX * 0.75, geometry.panelY * 0.4, cell * 0.78, p.accentAlt);
      addSparkle(primitives, width - leftX * 0.75, geometry.panelY * 1.1, cell * 0.65, p.soft);
      addSparkle(primitives, leftX * 0.52, sideTop + cell * 1.2, cell * 0.52, p.accentAlt);
      addSparkle(primitives, width - leftX * 0.6, sideBottom - cell * 0.6, cell * 0.72, p.soft);
      break;
    }
    case "retro-terminal": {
      const screenW = width * 0.44;
      const screenH = topY * 0.78;
      const screenX = (width - screenW) / 2;
      const screenY = topY * 0.14;
      addRect(primitives, screenX, screenY, screenW, screenH, p.border, cell * 0.9);
      addRect(
        primitives,
        screenX + cell * 0.28,
        screenY + cell * 0.28,
        screenW - cell * 0.56,
        screenH - cell * 0.56,
        p.soft,
        cell * 0.65,
      );
      addCircle(primitives, screenX + screenW * 0.36, screenY + screenH * 0.42, cell * 0.28, p.ink);
      addCircle(primitives, screenX + screenW * 0.64, screenY + screenH * 0.42, cell * 0.28, p.ink);
      addWaveBand(primitives, screenX + screenW * 0.38, screenY + screenH * 0.53, screenW * 0.24, cell * 0.38, p.ink, 1);
      addRect(primitives, leftX * 0.5, geometry.sideTop + cell, cell * 0.7, sideBottom - sideTop - cell, p.border, cell * 0.3);
      addRect(primitives, width - leftX * 0.5 - cell * 0.7, geometry.sideTop + cell, cell * 0.7, sideBottom - sideTop - cell, p.border, cell * 0.3);
      addRect(primitives, leftX * 0.4, height - cell * 1.5, cell * 0.7, cell * 0.7, p.accent, cell * 0.15);
      addRect(primitives, leftX * 0.4 + cell * 0.45, height - cell * 1.5, cell * 0.7, cell * 0.7, p.accentAlt, cell * 0.15);
      addRect(primitives, width - leftX * 0.4 - cell * 1.1, height - cell * 1.5, cell * 1.1, cell * 0.7, p.border, cell * 0.15);
      break;
    }
    case "botanical-garden": {
      for (let index = 0; index < 4; index += 1) {
        const y = sideTop + cell * 1.1 + index * ((sideBottom - sideTop - cell * 2.2) / 3);
        addLeaf(primitives, leftX * 0.55, y, cell * 1.1, cell * 2.4, -0.45, p.border);
        addLeaf(primitives, leftX * 0.22, y + cell * 0.5, cell * 0.9, cell * 1.9, 0.5, p.accent);
        addLeaf(primitives, width - leftX * 0.55, y, cell * 1.1, cell * 2.4, 0.45, p.border);
        addLeaf(primitives, width - leftX * 0.22, y + cell * 0.5, cell * 0.9, cell * 1.9, -0.5, p.accent);
      }
      addFlower(primitives, leftX * 0.75, geometry.panelY * 0.5, cell * 0.95, p.accentAlt, p.accent, 5);
      addFlower(primitives, width - leftX * 0.75, geometry.panelY * 0.5, cell * 0.95, p.accentAlt, p.accent, 5);
      addFlower(primitives, width * 0.34, topY * 0.36, cell * 0.55, p.soft, p.accent, 5);
      addRect(primitives, leftX * 0.8, height - cell * 1.25, cell * 1.1, cell * 0.55, p.accent, cell * 0.27);
      addRect(primitives, width - leftX * 0.8 - cell * 1.1, height - cell * 1.25, cell * 1.1, cell * 0.55, p.accent, cell * 0.27);
      break;
    }
    case "cloud-dream": {
      addCloud(primitives, leftX * 1.1, topY * 0.6, cell * 0.85, p.accentAlt);
      addCloud(primitives, width - leftX * 1.1, topY * 0.58, cell * 0.85, p.accentAlt);
      addCloud(primitives, width * 0.5, topY * 0.4, cell * 0.55, p.soft);
      addCircle(primitives, width - leftX * 0.58, geometry.panelY * 1.95, cell * 0.52, p.accent);
      addCircle(primitives, width - leftX * 0.58 + cell * 0.22, geometry.panelY * 1.86, cell * 0.44, p.outer);
      addSparkle(primitives, leftX * 0.6, geometry.panelY * 1.8, cell * 0.55, p.accentAlt);
      addSparkle(primitives, width - leftX * 0.6, sideBottom - cell * 1.3, cell * 0.6, p.soft);
      addSparkle(primitives, leftX * 0.55, sideBottom - cell * 0.8, cell * 0.45, p.accentAlt);
      addCircle(primitives, leftX * 0.7, sideTop + cell * 1.8, cell * 0.2, p.soft);
      addCircle(primitives, width - leftX * 0.7, sideTop + cell * 3.1, cell * 0.16, p.soft);
      break;
    }
    case "pastel-gadget": {
      addRect(primitives, width * 0.36, topY * 0.28, width * 0.28, topY * 0.26, p.border, cell * 0.25);
      addCircle(primitives, width * 0.66, topY * 0.41, cell * 0.18, p.accent);
      addRect(primitives, leftX * 0.45, sideTop + cell, cell * 0.75, cell * 3.6, p.accent, cell * 0.35);
      addRect(primitives, width - leftX * 0.45 - cell * 0.75, sideTop + cell, cell * 0.75, cell * 2.2, p.accentAlt, cell * 0.35);
      addCircle(primitives, leftX * 0.75, sideBottom - cell * 0.7, cell * 0.38, p.accent);
      addSparkle(primitives, width - leftX * 0.8, geometry.panelY * 0.5, cell * 0.65, p.accentAlt);
      addDiamond(primitives, leftX * 0.72, geometry.panelY * 0.52, cell * 0.42, cell * 0.42, p.accent);
      addRect(primitives, width - leftX * 0.9, height - cell * 1.5, cell * 0.9, cell * 0.9, p.accentAlt, cell * 0.25);
      break;
    }
    case "cafe-corner": {
      addCircle(primitives, width / 2, topY * 0.62, topY * 0.36, p.panel);
      addCircle(primitives, width / 2, topY * 0.62, topY * 0.3, p.border);
      addCircle(primitives, width / 2, topY * 0.62, topY * 0.24, p.soft);
      addCircle(primitives, width / 2 + topY * 0.34, topY * 0.62, topY * 0.14, p.soft);
      addCircle(primitives, width / 2 + topY * 0.34, topY * 0.62, topY * 0.1, p.outer);
      for (let index = 0; index < 3; index += 1) {
        addWaveBand(primitives, width * 0.42 + index * cell * 0.75, topY * 0.12, cell * 0.5, topY * 0.18, p.accent, 1);
      }
      addLeaf(primitives, leftX * 0.5, sideTop + cell * 2, cell * 1, cell * 2.2, 0.4, p.accentAlt);
      addLeaf(primitives, width - leftX * 0.5, sideTop + cell * 2, cell * 1, cell * 2.2, -0.4, p.accentAlt);
      addLeaf(primitives, leftX * 0.75, sideBottom - cell * 1.7, cell * 0.9, cell * 1.9, -0.5, p.border);
      addLeaf(primitives, width - leftX * 0.75, sideBottom - cell * 1.7, cell * 0.9, cell * 1.9, 0.5, p.border);
      addCircle(primitives, leftX * 0.7, geometry.panelY * 0.45, cell * 0.42, p.border);
      addCircle(primitives, width - leftX * 0.7, geometry.panelY * 0.45, cell * 0.42, p.border);
      addCircle(primitives, leftX * 0.85, height - cell * 1.2, cell * 0.42, p.accentAlt);
      addCircle(primitives, width - leftX * 0.85, height - cell * 1.2, cell * 0.42, p.accentAlt);
      break;
    }
    case "sunny-bloom": {
      addSparkle(primitives, leftX * 0.82, topY * 0.55, cell * 1.2, p.accent);
      addFlower(primitives, width - leftX * 0.82, topY * 0.55, cell * 1.15, p.accentAlt, p.accent, 6);
      addFlower(primitives, leftX * 0.75, sideTop + cell * 1.1, cell * 0.9, p.soft, p.accent, 6);
      addFlower(primitives, rightX + leftX * 0.25, sideTop + cell * 2.2, cell * 1.05, p.soft, p.accent, 6);
      addSparkle(primitives, leftX * 0.7, sideBottom - cell * 1.6, cell * 0.8, p.accentAlt);
      addSparkle(primitives, width - leftX * 0.8, sideBottom - cell * 1.2, cell * 0.9, p.accent);
      addCircle(primitives, width / 2, topY * 0.38, cell * 0.55, p.accent);
      addCircle(primitives, width / 2 - cell * 0.18, topY * 0.36, cell * 0.07, p.ink);
      addCircle(primitives, width / 2 + cell * 0.18, topY * 0.36, cell * 0.07, p.ink);
      addWaveBand(primitives, width / 2 - cell * 0.18, topY * 0.43, cell * 0.36, cell * 0.12, p.ink, 1);
      break;
    }
    case "glass-phone": {
      addCircle(primitives, width - leftX * 0.7, topY * 0.36, cell * 0.52, p.border);
      addCircle(primitives, width - leftX * 0.7, topY * 0.36, cell * 0.28, p.ink);
      addCircle(primitives, width - leftX * 0.7 - cell * 1.25, topY * 0.36, cell * 0.2, p.border);
      addRect(primitives, width - leftX * 0.45 - cell * 0.5, sideTop + cell, cell * 0.5, cell * 2.8, p.accent, cell * 0.25);
      addRect(primitives, leftX * 0.35, sideTop + cell * 1.4, cell * 0.48, cell * 1.6, p.accentAlt, cell * 0.22);
      addRect(primitives, leftX * 0.35, sideTop + cell * 3.2, cell * 0.48, cell * 1.6, p.accent, cell * 0.22);
      addCircle(primitives, leftX * 0.7, height - cell * 1.6, cell * 0.55, p.accentAlt);
      addCircle(primitives, width - leftX * 0.7, height - cell * 1.6, cell * 0.55, p.accent);
      break;
    }
    case "torii-blossom": {
      addRect(primitives, width * 0.2, topY * 0.22, cell * 1.1, topY * 0.7, p.accent, cell * 0.18);
      addRect(primitives, width * 0.8 - cell * 1.1, topY * 0.22, cell * 1.1, topY * 0.7, p.accent, cell * 0.18);
      addRect(primitives, width * 0.14, topY * 0.18, width * 0.72, cell * 0.46, p.border, cell * 0.22);
      addRect(primitives, width * 0.18, topY * 0.54, width * 0.64, cell * 0.36, p.border, cell * 0.18);
      addLantern(primitives, width - leftX * 0.65, topY * 0.9, cell * 0.72, p.accentAlt, p.border);
      for (let index = 0; index < 5; index += 1) {
        addFlower(primitives, leftX * 0.45 + (index % 2) * cell * 0.9, sideTop + cell * 1.2 + index * cell * 1.25, cell * 0.52, p.accentAlt, p.accent, 5);
        addFlower(primitives, width - leftX * 0.45 - (index % 2) * cell * 0.9, sideTop + cell * 1.7 + index * cell * 1.1, cell * 0.52, p.soft, p.accent, 5);
      }
      addLeaf(primitives, leftX * 0.9, sideBottom - cell * 0.8, cell * 0.8, cell * 1.5, 0.8, p.accent);
      addLeaf(primitives, width - leftX * 0.9, sideBottom - cell * 0.8, cell * 0.8, cell * 1.5, -0.8, p.accent);
      break;
    }
    case "bamboo-zen": {
      for (const x of [leftX * 0.35, leftX * 0.95]) {
        addRect(primitives, x, geometry.panelY * 0.3, cell * 0.72, height - geometry.panelY * 0.6, p.accent, cell * 0.16);
        for (let index = 0; index < 4; index += 1) {
          addRect(primitives, x - cell * 0.04, geometry.panelY * 0.5 + index * ((height - geometry.panelY) / 4), cell * 0.8, cell * 0.16, p.border, cell * 0.08);
        }
      }
      for (const x of [width - leftX * 0.35 - cell * 0.72, width - leftX * 0.95 - cell * 0.72]) {
        addRect(primitives, x, geometry.panelY * 0.3, cell * 0.72, height - geometry.panelY * 0.6, p.accent, cell * 0.16);
        for (let index = 0; index < 4; index += 1) {
          addRect(primitives, x - cell * 0.04, geometry.panelY * 0.5 + index * ((height - geometry.panelY) / 4), cell * 0.8, cell * 0.16, p.border, cell * 0.08);
        }
      }
      addCircle(primitives, width - leftX * 0.95, topY * 0.6, topY * 0.28, p.accentAlt);
      addCircle(primitives, width - leftX * 0.95, topY * 0.6, topY * 0.13, p.outerAlt);
      addLeaf(primitives, leftX * 0.72, sideTop + cell * 1.3, cell * 0.9, cell * 2.1, 0.65, p.border);
      addLeaf(primitives, leftX * 0.5, height - cell * 1.9, cell * 0.85, cell * 1.8, -0.55, p.accentAlt);
      addCircle(primitives, leftX * 0.8, height - cell * 1.0, cell * 0.55, p.border);
      addCircle(primitives, leftX * 1.05, height - cell * 0.9, cell * 0.32, p.soft);
      addLeaf(primitives, width - leftX * 0.75, height - cell * 1.8, cell * 0.85, cell * 1.8, 0.55, p.accentAlt);
      break;
    }
    case "neon-alley": {
      for (const x of [leftX * 0.45, width - leftX * 0.45 - cell * 0.65]) {
        addRect(primitives, x, geometry.panelY + cell * 0.8, cell * 0.65, geometry.panelH - cell * 1.4, p.accent, cell * 0.2);
        addRect(primitives, x + cell * 0.2, geometry.panelY + cell * 1.2, cell * 0.25, geometry.panelH - cell * 2.2, p.outer, cell * 0.08);
      }
      addRect(primitives, leftX * 0.45, topY * 0.36, cell * 0.65, topY * 0.5, p.accentAlt, cell * 0.2);
      addRect(primitives, width - leftX * 0.45 - cell * 0.65, topY * 0.58, cell * 0.65, topY * 0.42, p.accent, cell * 0.2);
      addLantern(primitives, width * 0.34, topY * 0.46, cell * 0.48, p.accent, p.accentAlt);
      addLantern(primitives, width * 0.62, topY * 0.5, cell * 0.42, p.accentAlt, p.accent);
      addSparkle(primitives, width * 0.48, topY * 0.72, cell * 0.6, p.accentAlt);
      addSparkle(primitives, leftX * 0.65, geometry.panelY * 0.4, cell * 0.45, p.accent);
      addSparkle(primitives, width - leftX * 0.65, sideBottom - cell * 1.1, cell * 0.55, p.accentAlt);
      addCircle(primitives, leftX * 0.9, height - cell * 1.15, cell * 0.26, p.accent);
      break;
    }
    case "gold-lattice": {
      const grid = cell * 1.25;
      for (let x = geometry.panelX * 0.4; x < width - geometry.panelX * 0.4; x += grid) {
        addDiamond(primitives, x, geometry.panelY * 0.36, cell * 0.42, cell * 0.42, p.accent);
        addDiamond(primitives, x, height - geometry.panelY * 0.25, cell * 0.42, cell * 0.42, p.accent);
      }
      for (let y = geometry.panelY * 0.7; y < height - geometry.panelY * 0.6; y += grid) {
        addDiamond(primitives, geometry.panelX * 0.38, y, cell * 0.38, cell * 0.38, p.accentAlt);
        addDiamond(primitives, width - geometry.panelX * 0.38, y, cell * 0.38, cell * 0.38, p.accentAlt);
      }
      addPolygon(
        primitives,
        [
          [width * 0.5, topY * 0.12],
          [width * 0.68, topY * 0.8],
          [width * 0.32, topY * 0.8],
        ],
        p.accent,
      );
      addPolygon(
        primitives,
        [
          [width * 0.5, topY * 0.3],
          [width * 0.6, topY * 0.72],
          [width * 0.4, topY * 0.72],
        ],
        p.outer,
      );
      addLeaf(primitives, leftX * 0.72, geometry.panelY * 0.6, cell * 0.9, cell * 1.8, 0.55, p.accentAlt);
      addLeaf(primitives, width - leftX * 0.72, geometry.panelY * 0.6, cell * 0.9, cell * 1.8, -0.55, p.accentAlt);
      break;
    }
    case "sakura-luck": {
      addMiniCat(primitives, leftX * 0.9, topY * 0.7, cell * 1.45, p.soft, p.ink, p.accent);
      addCircle(primitives, width - leftX * 0.9, topY * 0.68, cell * 1.05, p.accentAlt);
      addCircle(primitives, width - leftX * 0.9, topY * 0.68, cell * 0.68, p.soft);
      addCircle(primitives, width - leftX * 0.9 - cell * 0.28, topY * 0.68, cell * 0.1, p.ink);
      addCircle(primitives, width - leftX * 0.9 + cell * 0.28, topY * 0.68, cell * 0.1, p.ink);
      addWaveBand(primitives, width - leftX * 0.9 - cell * 0.22, topY * 0.72, cell * 0.44, cell * 0.16, p.ink, 1);
      for (let index = 0; index < 4; index += 1) {
        addFlower(primitives, leftX * 0.45 + (index % 2) * cell * 0.8, sideTop + cell * 1.2 + index * cell * 1.1, cell * 0.5, p.accent, p.soft, 5);
        addFlower(primitives, width - leftX * 0.45 - (index % 2) * cell * 0.8, sideTop + cell * 1.7 + index * cell * 1.1, cell * 0.45, p.soft, p.accent, 5);
      }
      addPolygon(
        primitives,
        [
          [width - leftX * 0.95, height - cell * 1.35],
          [width - leftX * 0.25, height - cell * 0.95],
          [width - leftX * 0.95, height - cell * 0.55],
        ],
        p.accent,
      );
      addCircle(primitives, leftX * 0.8, height - cell * 1.25, cell * 0.42, p.accentAlt);
      break;
    }
    case "matcha-room": {
      for (const x of [geometry.panelX * 0.18, geometry.panelX * 0.62, width - geometry.panelX * 0.62 - cell * 0.45, width - geometry.panelX * 0.18 - cell * 0.45]) {
        addRect(primitives, x, geometry.panelY * 0.28, cell * 0.45, height - geometry.panelY * 0.56, p.border, cell * 0.1);
      }
      addCircle(primitives, width / 2, topY * 0.58, topY * 0.32, p.soft);
      addCircle(primitives, width / 2, topY * 0.58, topY * 0.24, p.accent);
      addCircle(primitives, width / 2, topY * 0.58, topY * 0.17, p.accentAlt);
      for (let index = 0; index < 4; index += 1) {
        addRect(primitives, width / 2 - cell * 0.7 + index * cell * 0.36, topY * 0.12, cell * 0.16, topY * 0.32, p.border, cell * 0.08);
      }
      addLeaf(primitives, leftX * 0.75, sideTop + cell * 1.4, cell * 0.9, cell * 2.1, 0.55, p.accentAlt);
      addLeaf(primitives, leftX * 0.55, sideBottom - cell * 1.8, cell * 0.9, cell * 2, -0.5, p.soft);
      addFlower(primitives, leftX * 0.65, sideBottom - cell * 0.9, cell * 0.7, p.soft, p.accent, 5);
      addLeaf(primitives, width - leftX * 0.75, sideTop + cell * 1.6, cell * 0.9, cell * 2.1, -0.55, p.accentAlt);
      addFlower(primitives, width - leftX * 0.65, sideBottom - cell * 0.9, cell * 0.7, p.soft, p.accent, 5);
      break;
    }
    case "koi-waves": {
      addWaveBand(primitives, 0, geometry.sideBottom, width, height - geometry.sideBottom, p.soft, 5);
      addWaveBand(primitives, 0, geometry.sideBottom + cell * 1.5, width, cell * 2.2, p.accentAlt, 4);
      addWaveBand(primitives, 0, geometry.sideBottom + cell * 3.2, width, cell * 2.4, p.accent, 4);
      addWaveBand(primitives, 0, geometry.panelY * 0.18, width, geometry.panelY * 0.55, p.soft, 5);
      addKoi(primitives, leftX * 0.85, geometry.panelY * 1.05, cell * 2.2, 0.5, p.panel, p.accent);
      addKoi(primitives, width - leftX * 0.85, geometry.panelY * 0.85, cell * 2.1, -0.55, p.accentAlt, p.panel);
      addKoi(primitives, leftX * 0.85, sideBottom - cell * 0.9, cell * 1.8, -0.4, p.accentAlt, p.panel);
      addSparkle(primitives, width - leftX * 0.9, sideTop + cell * 1.2, cell * 0.65, p.accent);
      addSparkle(primitives, leftX * 0.75, topY * 0.6, cell * 0.55, p.accentAlt);
      break;
    }
    case "festival-lanterns": {
      addFirework(primitives, leftX * 1.0, topY * 0.5, cell * 1.25, p.accentAlt, 12);
      addFirework(primitives, width - leftX * 1.0, topY * 0.55, cell * 1.25, p.accent, 12);
      addFirework(primitives, width / 2, topY * 0.32, cell * 0.8, p.soft, 10);
      addLantern(primitives, leftX * 0.65, sideTop + cell * 1.3, cell * 0.7, p.accent, p.soft);
      addLantern(primitives, width - leftX * 0.65, sideTop + cell * 1.3, cell * 0.7, p.accentAlt, p.soft);
      addLantern(primitives, leftX * 0.65, sideBottom - cell * 0.75, cell * 0.7, p.accentAlt, p.soft);
      addLantern(primitives, width - leftX * 0.65, sideBottom - cell * 0.75, cell * 0.7, p.accent, p.soft);
      addCircle(primitives, width - leftX * 0.75, sideTop + cell * 3.1, cell * 0.9, p.accentAlt);
      addCircle(primitives, width - leftX * 0.75, sideTop + cell * 3.1, cell * 0.62, p.outer);
      addCircle(primitives, leftX * 0.75, sideTop + cell * 3.15, cell * 0.75, p.soft);
      addCircle(primitives, leftX * 0.75, sideTop + cell * 3.15, cell * 0.5, p.accentAlt);
      break;
    }
    case "great-wave": {
      addPolygon(
        primitives,
        [
          [width * 0.36, geometry.panelY * 0.82],
          [width * 0.5, geometry.panelY * 0.14],
          [width * 0.64, geometry.panelY * 0.82],
        ],
        p.border,
      );
      addPolygon(
        primitives,
        [
          [width * 0.42, geometry.panelY * 0.82],
          [width * 0.5, geometry.panelY * 0.38],
          [width * 0.58, geometry.panelY * 0.82],
        ],
        p.soft,
      );
      addCircle(primitives, width - leftX * 0.85, topY * 0.5, topY * 0.28, p.accentAlt);
      addCloud(primitives, leftX * 0.95, topY * 0.68, cell * 0.62, p.soft);
      addCloud(primitives, width - leftX * 0.95, topY * 0.95, cell * 0.52, p.soft);
      addWaveBand(primitives, 0, geometry.sideBottom, width, height - geometry.sideBottom, p.accent, 5);
      addWaveBand(primitives, 0, geometry.sideBottom + cell * 1.6, width, cell * 2.1, p.soft, 4);
      addWaveBand(primitives, 0, geometry.sideBottom + cell * 3.1, width, cell * 2.5, p.border, 4);
      addLeaf(primitives, leftX * 0.55, geometry.panelY * 0.45, cell * 0.7, cell * 1.5, 0.65, p.accent);
      addLeaf(primitives, leftX * 0.35, geometry.panelY * 0.85, cell * 0.6, cell * 1.2, -0.5, p.accent);
      addSparkle(primitives, width - leftX * 0.55, sideBottom - cell * 1.1, cell * 0.6, p.accentAlt);
      addSparkle(primitives, leftX * 0.55, sideBottom - cell * 0.7, cell * 0.5, p.accentAlt);
      break;
    }
  }
}

function addLabelBanner(
  primitives: RenderPrimitive[],
  design: FrameCollectionDesign,
  layout: CollectionFrameLayout,
  bottomSpace: number,
  baselineY: number,
) {
  if (design.labelStyle === "plain") return;
  const p = design.palette;
  const bannerW = Math.max(
    layout.width * 0.3,
    layout.width - Math.max(layout.offsetX * 1.5, layout.cellSize * 5),
  );
  const bannerH = Math.max(layout.cellSize * 1.8, bottomSpace * 0.36);
  const bannerX = (layout.width - bannerW) / 2;
  const bannerY = baselineY - bannerH * 0.7;
  const radius =
    design.labelStyle === "pill" ? bannerH / 2 : layout.cellSize * 0.55;
  const inset = Math.max(1, layout.cellSize * 0.18);

  if (design.labelStyle === "ribbon") {
    const tailW = layout.cellSize * 1.05;
    const tailH = bannerH * 0.72;
    for (const side of [-1, 1]) {
      const edge = side < 0 ? bannerX : bannerX + bannerW;
      addPolygon(
        primitives,
        [
          [edge, bannerY + bannerH * 0.28],
          [edge + side * tailW, bannerY + bannerH * 0.08],
          [edge + side * tailW, bannerY + tailH],
          [edge, bannerY + bannerH * 0.72],
        ],
        p.accentAlt,
      );
    }
  }

  addRect(
    primitives,
    bannerX,
    bannerY,
    bannerW,
    bannerH,
    design.labelStyle === "plaque" ? p.accentAlt : p.accent,
    radius,
  );
  addRect(
    primitives,
    bannerX + inset,
    bannerY + inset,
    bannerW - inset * 2,
    bannerH - inset * 2,
    p.soft,
    Math.max(0, radius - inset),
  );
}

export function addCollectionFrameBase(
  primitives: RenderPrimitive[],
  design: FrameCollectionDesign,
  layout: CollectionFrameLayout,
  settings: StyleSettings,
) {
  const palette = design.palette;
  const { cellSize: cell, width, height, qrCoreSize, offsetX, offsetY } = layout;

  primitives.push({
    t: "rect",
    x: 0,
    y: 0,
    w: width,
    h: height,
    radius: cell * 1.7,
    fill: {
      kind: "gradient",
      colors: [palette.outer, palette.outerAlt],
      angle: 135,
    },
  });

  const panelPad = cell * 1.05;
  const panelX = Math.max(0, offsetX - panelPad);
  const panelY = Math.max(0, offsetY - panelPad);
  const panelW = qrCoreSize + panelPad * 2;
  const panelH = qrCoreSize + panelPad * 2;
  const panelRadius = cell * 1.45;
  const borderWidth = Math.max(2, Math.round(cell * 0.22));

  if (design.id === "glass-phone") {
    addRect(
      primitives,
      panelX - cell * 0.28,
      panelY - cell * 0.28,
      panelW + cell * 0.56,
      panelH + cell * 0.56,
      palette.accentAlt,
      panelRadius + cell * 0.3,
    );
  }

  addRect(primitives, panelX, panelY, panelW, panelH, palette.border, panelRadius);
  addRect(
    primitives,
    panelX + borderWidth,
    panelY + borderWidth,
    panelW - borderWidth * 2,
    panelH - borderWidth * 2,
    settings.background,
    Math.max(0, panelRadius - borderWidth),
  );

  const qrBottom = offsetY + qrCoreSize;
  const bottomSpace = Math.max(0, height - qrBottom);
  const baselineY = qrBottom + bottomSpace * 0.6;

  const geometry: MotifGeometry = {
    width,
    height,
    cell,
    qrBottom,
    panelX,
    panelY,
    panelW,
    panelH,
    topY: panelY,
    leftX: panelX,
    rightX: width - panelX,
    sideTop: panelY,
    sideBottom: qrBottom + panelPad,
  };

  addMotif(primitives, design, geometry);
  addLabelBanner(primitives, design, layout, bottomSpace, baselineY);
}
