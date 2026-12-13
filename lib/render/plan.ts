import type { QRCode } from "qrcode";

import type { Fill, FinderShape, ModuleShape, StyleSettings } from "@/types";

export type RenderPrimitive =
  | {
      t: "rect";
      x: number;
      y: number;
      w: number;
      h: number;
      radius?: number;
      fill: Fill;
    }
  | {
      t: "circle";
      cx: number;
      cy: number;
      r: number;
      fill: Fill;
    };

export interface RenderPlan {
  size: number;
  cellSize: number;
  moduleCount: number;
  background: Fill;
  primitives: RenderPrimitive[];
}

const FINDER_SIZE = 7;
const FINDER_ZONE = FINDER_SIZE + 1;
const MIN_QUIET_ZONE = 4;

function finderOrigins(moduleCount: number): [number, number][] {
  return [
    [0, 0],
    [0, moduleCount - FINDER_SIZE],
    [moduleCount - FINDER_SIZE, 0],
  ];
}

function isFinderZone(row: number, column: number, moduleCount: number) {
  const inTopRows = row < FINDER_ZONE;
  const inBottomRows = row >= moduleCount - FINDER_ZONE;
  const inLeftColumns = column < FINDER_ZONE;
  const inRightColumns = column >= moduleCount - FINDER_ZONE;

  return (
    (inTopRows && inLeftColumns) ||
    (inTopRows && inRightColumns) ||
    (inBottomRows && inLeftColumns)
  );
}

function addModule(
  primitives: RenderPrimitive[],
  shape: ModuleShape,
  x: number,
  y: number,
  cellSize: number,
  fill: Fill,
) {
  switch (shape) {
    case "rounded":
      primitives.push({
        t: "rect",
        x,
        y,
        w: cellSize,
        h: cellSize,
        radius: cellSize * 0.35,
        fill,
      });
      return;
    case "dot":
      primitives.push({
        t: "circle",
        cx: x + cellSize / 2,
        cy: y + cellSize / 2,
        r: cellSize * 0.425,
        fill,
      });
      return;
    default:
      primitives.push({ t: "rect", x, y, w: cellSize, h: cellSize, fill });
  }
}

interface FinderOptions {
  x: number;
  y: number;
  cellSize: number;
  shape: FinderShape;
  fill: Fill;
  background: Fill;
}

function addFinder(primitives: RenderPrimitive[], options: FinderOptions) {
  const { x, y, cellSize, shape, fill, background } = options;
  const outerSize = cellSize * FINDER_SIZE;

  if (shape === "circle") {
    const centerX = x + outerSize / 2;
    const centerY = y + outerSize / 2;
    const radius = outerSize / 2;

    primitives.push({ t: "circle", cx: centerX, cy: centerY, r: radius, fill });
    primitives.push({
      t: "circle",
      cx: centerX,
      cy: centerY,
      r: radius * (5 / 7),
      fill: background,
    });
    primitives.push({
      t: "circle",
      cx: centerX,
      cy: centerY,
      r: radius * (3 / 7),
      fill,
    });
    return;
  }

  const isRounded = shape === "rounded";

  primitives.push({
    t: "rect",
    x,
    y,
    w: outerSize,
    h: outerSize,
    radius: isRounded ? cellSize * 2 : undefined,
    fill,
  });
  primitives.push({
    t: "rect",
    x: x + cellSize,
    y: y + cellSize,
    w: cellSize * 5,
    h: cellSize * 5,
    radius: isRounded ? cellSize * 1.4 : undefined,
    fill: background,
  });
  primitives.push({
    t: "rect",
    x: x + cellSize * 2,
    y: y + cellSize * 2,
    w: cellSize * 3,
    h: cellSize * 3,
    radius: isRounded ? cellSize * 0.8 : undefined,
    fill,
  });
}

export function buildRenderPlan(
  qr: QRCode,
  settings: StyleSettings,
): RenderPlan {
  const moduleCount = qr.modules.size;
  const quietZone = Math.max(MIN_QUIET_ZONE, Math.round(settings.quietZone));
  const totalModules = moduleCount + quietZone * 2;
  const exportSize = Math.max(1, Math.floor(settings.size));
  const cellSize = Math.max(1, Math.floor(exportSize / totalModules));
  const size = cellSize * totalModules;
  const primitives: RenderPrimitive[] = [];

  for (let row = 0; row < moduleCount; row += 1) {
    for (let column = 0; column < moduleCount; column += 1) {
      if (!qr.modules.get(row, column)) {
        continue;
      }

      if (isFinderZone(row, column, moduleCount)) {
        continue;
      }

      addModule(
        primitives,
        settings.moduleShape,
        (column + quietZone) * cellSize,
        (row + quietZone) * cellSize,
        cellSize,
        settings.fill,
      );
    }
  }

  const finderFill = settings.finderFill ?? settings.fill;

  for (const [row, column] of finderOrigins(moduleCount)) {
    addFinder(primitives, {
      x: (column + quietZone) * cellSize,
      y: (row + quietZone) * cellSize,
      cellSize,
      shape: settings.finderShape,
      fill: finderFill,
      background: settings.background,
    });
  }

  return {
    size,
    cellSize,
    moduleCount,
    background: settings.background,
    primitives,
  };
}
