import type { QRCode } from "qrcode";

import { getFrameCollectionDesign } from "@/lib/frame-collection";
import { addCollectionFrameBase } from "@/lib/render/frames";
import type {
  ClassicFrameKind,
  Fill,
  FinderShape,
  FrameOptions,
  LogoOptions,
  ModuleShape,
  StyleSettings,
} from "@/types";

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
    }
  | {
      t: "path";
      d: string;
      fill: Fill;
    }
  | {
      t: "grain";
      x: number;
      y: number;
      w: number;
      h: number;
      strength: number;
      seed: number;
    }
  | {
      t: "image";
      dataUrl: string;
      x: number;
      y: number;
      w: number;
      h: number;
      clip: LogoOptions["shape"];
      radius?: number;
      opacity?: number;
    }
  | {
      t: "text";
      x: number;
      y: number;
      text: string;
      fontSize: number;
      fontWeight: number;
      fontFamily: string;
      fill: string;
      anchor: "start" | "middle" | "end";
      opacity?: number;
      rotation?: number;
    };

export interface RenderPlan {
  size: number;
  width: number;
  height: number;
  cellSize: number;
  moduleCount: number;
  background: Fill;
  qrBox: {
    x: number;
    y: number;
    width: number;
    height: number;
    quietZone: number;
  };
  primitives: RenderPrimitive[];
}

const FINDER_SIZE = 7;
const FINDER_ZONE = FINDER_SIZE + 1;
const MIN_QUIET_ZONE = 4;
export const MAX_LOGO_SCALE = 0.25;
export const MIN_LOGO_SCALE = 0.08;
export const MIN_HALFTONE_RADIUS_RATIO = 0.38;
export const MAX_HALFTONE_RADIUS_RATIO = 0.48;
export const GRAIN_SEED = 0x51a7;

const HATCH_DIAGONAL_BANDS: readonly [number, number][] = [
  [0.04, 0.48],
  [0.58, 1.42],
  [1.52, 1.96],
];

const FRAME_SPACING: Record<
  Exclude<ClassicFrameKind, "none">,
  { side: number; top: number; bottom: number }
> = {
  card: { side: 2.2, top: 2.2, bottom: 5.4 },
  ticket: { side: 2.2, top: 2.2, bottom: 5.8 },
  stamp: { side: 1.8, top: 1.8, bottom: 4.6 },
  "counter-card": { side: 3.2, top: 5.6, bottom: 8.0 },
  "table-tent": { side: 8.0, top: 3.2, bottom: 7.0 },
  sticker: { side: 3.4, top: 2.4, bottom: 5.6 },
};

const FRAME_FONT_FAMILY = "Geist, ui-sans-serif, system-ui, sans-serif";

export const PROOF_WATERMARK_TITLE = "Qora · Free proof";
export const PROOF_WATERMARK_SUBTITLE =
  "800px watermarked proof · clean files after purchase";

export interface BuildRenderPlanOptions {
  proofWatermark?: boolean;
  proofCenterMark?: boolean;
  previewWatermark?: boolean;
}

const PROOF_MARK: LogoOptions = {
  dataUrl: "/brand/qora-mark.png",
  scale: 0.12,
  padding: 0.4,
  shape: "rounded",
};

interface FrameSpacing {
  side: number;
  top: number;
  bottom: number;
}

interface LayoutGeometry {
  cellSize: number;
  width: number;
  height: number;
  qrOriginX: number;
  qrOriginY: number;
  qrCoreSize: number;
  offsetX: number;
  offsetY: number;
  spacing: FrameSpacing;
}

function getFrameSpacing(
  frame: FrameOptions | undefined,
): FrameSpacing {
  if (!frame || frame.kind === "none") {
    return { side: 0, top: 0, bottom: 0 };
  }

  const collectionDesign = getFrameCollectionDesign(frame.kind);
  if (collectionDesign) {
    return collectionDesign.spacing;
  }

  return FRAME_SPACING[frame.kind as Exclude<ClassicFrameKind, "none">];
}

function computeLayout(
  totalModules: number,
  quietZone: number,
  exportSize: number,
  spacing: FrameSpacing,
): LayoutGeometry {
  const widthModules = totalModules + spacing.side * 2;
  const heightModules = totalModules + spacing.top + spacing.bottom;
  const cellSize = Math.max(
    1,
    Math.floor(exportSize / Math.max(widthModules, heightModules)),
  );
  const width = Math.round(cellSize * widthModules);
  const height = Math.round(cellSize * heightModules);
  const offsetX = Math.round(cellSize * spacing.side);
  const offsetY = Math.round(cellSize * spacing.top);
  const qrCoreSize = cellSize * totalModules;
  const qrOriginX = offsetX + quietZone * cellSize;
  const qrOriginY = offsetY + quietZone * cellSize;

  return {
    cellSize,
    width,
    height,
    offsetX,
    offsetY,
    qrCoreSize,
    qrOriginX,
    qrOriginY,
    spacing,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

interface Point {
  x: number;
  y: number;
}

function clipSquareByDiagonalSum(
  points: Point[],
  bound: number,
  keepGreaterEqual: boolean,
): Point[] {
  if (points.length === 0) {
    return points;
  }

  const result: Point[] = [];

  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    const currentValue = current.x + current.y;
    const nextValue = next.x + next.y;
    const currentInside = keepGreaterEqual
      ? currentValue >= bound
      : currentValue <= bound;
    const nextInside = keepGreaterEqual
      ? nextValue >= bound
      : nextValue <= bound;

    if (currentInside) {
      result.push(current);
    }

    if (currentInside !== nextInside) {
      const t = (bound - currentValue) / (nextValue - currentValue);
      result.push({
        x: current.x + (next.x - current.x) * t,
        y: current.y + (next.y - current.y) * t,
      });
    }
  }

  return result;
}

function hatchBandPath(
  x: number,
  y: number,
  cellSize: number,
  lowSum: number,
  highSum: number,
): string | null {
  const unitSquare: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];

  const clipped = clipSquareByDiagonalSum(
    clipSquareByDiagonalSum(unitSquare, lowSum, true),
    highSum,
    false,
  );

  if (clipped.length < 3) {
    return null;
  }

  return `${clipped
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${roundCoordinate(x + point.x * cellSize)} ${roundCoordinate(y + point.y * cellSize)}`,
    )
    .join(" ")} Z`;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LogoGeometry {
  clearBox: Box;
  centerX: number;
  centerY: number;
  imageBox: Box;
  shape: LogoOptions["shape"];
  dataUrl: string;
}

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

function boxesIntersect(a: Box, b: Box): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function computeLogoGeometry(
  moduleCount: number,
  cellSize: number,
  quietZone: number,
  offsetX: number,
  offsetY: number,
  logo: LogoOptions | undefined,
): LogoGeometry | null {
  if (!logo || !logo.dataUrl) {
    return null;
  }

  const matrixPx = moduleCount * cellSize;
  const qrOriginX = offsetX + quietZone * cellSize;
  const qrOriginY = offsetY + quietZone * cellSize;
  const safeScale = Math.min(
    MAX_LOGO_SCALE,
    Math.max(MIN_LOGO_SCALE, logo.scale),
  );
  const clearSize = matrixPx * safeScale;
  const centerX = qrOriginX + matrixPx / 2;
  const centerY = qrOriginY + matrixPx / 2;
  const clearBox: Box = {
    x: centerX - clearSize / 2,
    y: centerY - clearSize / 2,
    w: clearSize,
    h: clearSize,
  };

  const paddingPx = Math.min(
    clearSize * 0.22,
    Math.max(cellSize * 0.35, Math.max(0, logo.padding) * cellSize),
  );
  const imageSize = Math.max(cellSize, clearSize - paddingPx * 2);

  return {
    clearBox,
    centerX,
    centerY,
    imageBox: {
      x: centerX - imageSize / 2,
      y: centerY - imageSize / 2,
      w: imageSize,
      h: imageSize,
    },
    shape: logo.shape,
    dataUrl: logo.dataUrl,
  };
}

interface ModuleContext {
  shape: ModuleShape;
  x: number;
  y: number;
  cellSize: number;
  fill: Fill;
  row: number;
  column: number;
  moduleCount: number;
  halftoneStrength: number;
  connectRight?: boolean;
  connectDown?: boolean;
}

function addModule(primitives: RenderPrimitive[], context: ModuleContext) {
  const {
    shape,
    x,
    y,
    cellSize,
    fill,
    row,
    column,
    moduleCount,
    halftoneStrength,
  } = context;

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
      if (context.connectRight) {
        primitives.push({ t: "rect", x: x + cellSize / 2, y: y + cellSize * 0.18, w: cellSize, h: cellSize * 0.64, fill });
      }
      if (context.connectDown) {
        primitives.push({ t: "rect", x: x + cellSize * 0.18, y: y + cellSize / 2, w: cellSize * 0.64, h: cellSize, fill });
      }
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
    case "halftone": {
      const variation =
        moduleCount > 1 ? (row + column) / (2 * (moduleCount - 1)) : 0.5;
      const strength = clamp(halftoneStrength, 0, 1);
      const maxRatio =
        MIN_HALFTONE_RADIUS_RATIO +
        (MAX_HALFTONE_RADIUS_RATIO - MIN_HALFTONE_RADIUS_RATIO) * strength;
      const radiusRatio =
        MIN_HALFTONE_RADIUS_RATIO +
        (maxRatio - MIN_HALFTONE_RADIUS_RATIO) * variation;
      primitives.push({
        t: "circle",
        cx: x + cellSize / 2,
        cy: y + cellSize / 2,
        r: cellSize * radiusRatio,
        fill,
      });
      return;
    }
    case "pixel": {
      const inset = clamp(cellSize * 0.045, 0.4, 1.2);
      const side = Math.max(1, cellSize - inset * 2);
      primitives.push({
        t: "rect",
        x: x + inset,
        y: y + inset,
        w: side,
        h: side,
        fill,
      });
      return;
    }
    case "hatch": {
      for (const [lowSum, highSum] of HATCH_DIAGONAL_BANDS) {
        const d = hatchBandPath(x, y, cellSize, lowSum, highSum);
        if (d) {
          primitives.push({ t: "path", d, fill });
        }
      }
      return;
    }
    case "circuit": {
      const node = cellSize * 0.68;
      const trace = cellSize * 0.3;
      primitives.push({
        t: "rect",
        x: x + (cellSize - node) / 2,
        y: y + (cellSize - node) / 2,
        w: node,
        h: node,
        radius: node * 0.22,
        fill,
      });
      if (context.connectRight) {
        primitives.push({
          t: "rect",
          x: x + cellSize / 2,
          y: y + (cellSize - trace) / 2,
          w: cellSize,
          h: trace,
          radius: trace / 2,
          fill,
        });
      }
      if (context.connectDown) {
        primitives.push({
          t: "rect",
          x: x + (cellSize - trace) / 2,
          y: y + cellSize / 2,
          w: trace,
          h: cellSize,
          radius: trace / 2,
          fill,
        });
      }
      return;
    }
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

function addLogoPrimitives(
  primitives: RenderPrimitive[],
  logo: LogoGeometry,
  background: Fill,
) {
  if (logo.shape === "circle") {
    primitives.push({
      t: "circle",
      cx: logo.centerX,
      cy: logo.centerY,
      r: logo.clearBox.w / 2,
      fill: background,
    });
  } else {
    primitives.push({
      t: "rect",
      x: logo.clearBox.x,
      y: logo.clearBox.y,
      w: logo.clearBox.w,
      h: logo.clearBox.h,
      radius: logo.shape === "rounded" ? logo.clearBox.w * 0.2 : undefined,
      fill: background,
    });
  }

  primitives.push({
    t: "image",
    dataUrl: logo.dataUrl,
    x: logo.imageBox.x,
    y: logo.imageBox.y,
    w: logo.imageBox.w,
    h: logo.imageBox.h,
    clip: logo.shape,
    radius: logo.shape === "rounded" ? logo.imageBox.w * 0.16 : undefined,
  });
}

function firstFillColor(fill: Fill): string {
  return fill.colors[0] ?? "#141414";
}

function addFrameFooterRule(
  primitives: RenderPrimitive[],
  layout: LayoutGeometry,
  fill: Fill,
) {
  const bottomSpace = layout.height - (layout.offsetY + layout.qrCoreSize);
  const ruleWidth = layout.width - layout.offsetX * 2;
  if (bottomSpace <= 0 || ruleWidth <= 0) {
    return;
  }

  const lineHeight = Math.max(1, layout.cellSize * 0.06);
  primitives.push({
    t: "rect",
    x: layout.offsetX,
    y: layout.offsetY + layout.qrCoreSize + bottomSpace * 0.2,
    w: ruleWidth,
    h: lineHeight,
    radius: lineHeight / 2,
    fill,
  });
}

function addFrameBasePrimitives(
  primitives: RenderPrimitive[],
  frame: FrameOptions,
  layout: LayoutGeometry,
  settings: StyleSettings,
) {
  if (frame.kind === "none") {
    return;
  }

  const collectionDesign = getFrameCollectionDesign(frame.kind);
  if (collectionDesign) {
    addCollectionFrameBase(primitives, collectionDesign, layout, settings);
    return;
  }

  const { width, height, cellSize } = layout;
  const isStamp = frame.kind === "stamp";
  const isSticker = frame.kind === "sticker";
  const borderWidth = Math.max(
    2,
    Math.round(cellSize * (isStamp ? 0.14 : isSticker ? 0.28 : 0.2)),
  );
  const outerRadius =
    frame.kind === "card"
      ? cellSize * 1.1
      : frame.kind === "ticket"
        ? cellSize * 0.9
        : frame.kind === "counter-card"
          ? cellSize * 1.6
          : frame.kind === "table-tent"
            ? cellSize * 0.7
            : isSticker
              ? cellSize * 2.2
              : 0;
  const innerRadius =
    outerRadius > 0 ? Math.max(0, outerRadius - borderWidth) : undefined;

  primitives.push({
    t: "rect",
    x: 0,
    y: 0,
    w: width,
    h: height,
    radius: outerRadius > 0 ? outerRadius : undefined,
    fill: settings.fill,
  });

  primitives.push({
    t: "rect",
    x: borderWidth,
    y: borderWidth,
    w: Math.max(0, width - borderWidth * 2),
    h: Math.max(0, height - borderWidth * 2),
    radius: innerRadius,
    fill: settings.background,
  });

  if (frame.kind === "ticket") {
    const notchRadius = cellSize * 0.72;
    const dividerY = layout.offsetY + layout.qrCoreSize + cellSize * 0.6;
    primitives.push({
      t: "circle",
      cx: 0,
      cy: dividerY,
      r: notchRadius,
      fill: settings.background,
    });
    primitives.push({
      t: "circle",
      cx: width,
      cy: dividerY,
      r: notchRadius,
      fill: settings.background,
    });

    const dotRadius = Math.max(0.75, cellSize * 0.055);
    const startX = layout.offsetX + cellSize * 0.8;
    const endX = width - layout.offsetX - cellSize * 0.8;
    const step = Math.max(4, cellSize * 0.7);
    for (let x = startX; x <= endX; x += step) {
      primitives.push({
        t: "circle",
        cx: x,
        cy: dividerY,
        r: dotRadius,
        fill: settings.fill,
      });
    }
    return;
  }

  if (frame.kind === "stamp") {
    const perforationRadius = Math.max(1.5, cellSize * 0.42);
    const step = Math.max(8, cellSize * 1.25);
    const start = step / 2;

    for (let x = start; x < width; x += step) {
      primitives.push({
        t: "circle",
        cx: x,
        cy: 0,
        r: perforationRadius,
        fill: settings.background,
      });
      primitives.push({
        t: "circle",
        cx: x,
        cy: height,
        r: perforationRadius,
        fill: settings.background,
      });
    }

    for (let y = start; y < height; y += step) {
      primitives.push({
        t: "circle",
        cx: 0,
        cy: y,
        r: perforationRadius,
        fill: settings.background,
      });
      primitives.push({
        t: "circle",
        cx: width,
        cy: y,
        r: perforationRadius,
        fill: settings.background,
      });
    }
    return;
  }

  if (frame.kind === "counter-card") {
    const barHeight = cellSize * 0.38;
    const barY = layout.offsetY * 0.36;
    const contentWidth = width - layout.offsetX * 2;
    const barWidth = Math.min(contentWidth, cellSize * 5.6);

    if (barWidth > 0 && barY + barHeight <= layout.offsetY) {
      primitives.push({
        t: "rect",
        x: layout.offsetX,
        y: barY,
        w: barWidth,
        h: barHeight,
        radius: barHeight / 2,
        fill: settings.fill,
      });

      const dotRadius = cellSize * 0.18;
      const dotGap = cellSize * 0.72;
      const lastDotX = width - layout.offsetX - dotRadius;
      for (let index = 0; index < 3; index += 1) {
        const dotX = lastDotX - index * dotGap;
        if (
          dotX - dotRadius >
          layout.offsetX + barWidth + cellSize * 0.4
        ) {
          primitives.push({
            t: "circle",
            cx: dotX,
            cy: barY + barHeight / 2,
            r: dotRadius,
            fill: settings.fill,
          });
        }
      }
    }

    addFrameFooterRule(primitives, layout, settings.fill);
    return;
  }

  if (frame.kind === "table-tent") {
    const centerX = width / 2;
    const motifY = layout.offsetY * 0.5;
    const lineHeight = Math.max(1, cellSize * 0.07);
    const lineStart = layout.offsetX + cellSize * 1.1;
    const lineEnd = width - layout.offsetX - cellSize * 1.1;
    const gapHalf = cellSize * 1.5;

    if (motifY - lineHeight / 2 >= 0) {
      const leftWidth = centerX - gapHalf - lineStart;
      if (leftWidth > 0) {
        primitives.push({
          t: "rect",
          x: lineStart,
          y: motifY - lineHeight / 2,
          w: leftWidth,
          h: lineHeight,
          radius: lineHeight / 2,
          fill: settings.fill,
        });
      }

      const rightStart = centerX + gapHalf;
      const rightWidth = lineEnd - rightStart;
      if (rightWidth > 0) {
        primitives.push({
          t: "rect",
          x: rightStart,
          y: motifY - lineHeight / 2,
          w: rightWidth,
          h: lineHeight,
          radius: lineHeight / 2,
          fill: settings.fill,
        });
      }

      const diamond = cellSize * 0.52;
      if (diamond > 0 && motifY + diamond <= layout.offsetY) {
        primitives.push({
          t: "path",
          d: `M ${roundCoordinate(centerX)} ${roundCoordinate(motifY - diamond)} L ${roundCoordinate(centerX + diamond)} ${roundCoordinate(motifY)} L ${roundCoordinate(centerX)} ${roundCoordinate(motifY + diamond)} L ${roundCoordinate(centerX - diamond)} ${roundCoordinate(motifY)} Z`,
          fill: settings.fill,
        });
      }
    }

    addFrameFooterRule(primitives, layout, settings.fill);
    return;
  }

  if (isSticker) {
    const inset = Math.max(borderWidth * 2.2, cellSize * 0.58);
    const lineWidth = Math.max(1, Math.round(cellSize * 0.09));

    if (inset > 0 && inset + lineWidth < layout.offsetY) {
      const top = inset;
      const bottom = height - inset - lineWidth;
      const innerTop = inset + lineWidth;
      const innerBottom = height - inset - lineWidth;
      const verticalHeight = innerBottom - innerTop;

      primitives.push({
        t: "rect",
        x: inset,
        y: top,
        w: Math.max(0, width - inset * 2),
        h: lineWidth,
        radius: lineWidth / 2,
        fill: settings.fill,
      });
      primitives.push({
        t: "rect",
        x: inset,
        y: bottom,
        w: Math.max(0, width - inset * 2),
        h: lineWidth,
        radius: lineWidth / 2,
        fill: settings.fill,
      });

      if (verticalHeight > 0) {
        primitives.push({
          t: "rect",
          x: inset,
          y: innerTop,
          w: lineWidth,
          h: verticalHeight,
          radius: lineWidth / 2,
          fill: settings.fill,
        });
        primitives.push({
          t: "rect",
          x: width - inset - lineWidth,
          y: innerTop,
          w: lineWidth,
          h: verticalHeight,
          radius: lineWidth / 2,
          fill: settings.fill,
        });
      }
    }
  }
}

function addFrameLabelPrimitive(
  primitives: RenderPrimitive[],
  frame: FrameOptions,
  layout: LayoutGeometry,
  settings: StyleSettings,
) {
  if (frame.kind === "none") {
    return;
  }

  const label = frame.label?.trim();
  if (!label) {
    return;
  }

  const bottomSpace = layout.height - (layout.offsetY + layout.qrCoreSize);
  if (bottomSpace <= 0) {
    return;
  }

  const isCollectionFrame = getFrameCollectionDesign(frame.kind) !== undefined;
  const isPrintLayout =
    frame.kind === "counter-card" ||
    frame.kind === "table-tent" ||
    frame.kind === "sticker";
  const availableWidth = Math.max(1, layout.width - layout.offsetX * 2);
  const maxFontSize = Math.max(
    8,
    Math.min(
      layout.cellSize * (isPrintLayout ? 1.5 : 1.05),
      bottomSpace * 0.4,
    ),
  );
  const fitFontSize =
    availableWidth / (Math.max(1, label.length) * 0.58);
  const fontSize = Math.max(8, Math.min(maxFontSize, fitFontSize));
  const collectionDesign = getFrameCollectionDesign(frame.kind);
  const labelColor =
    frame.labelColor?.trim() ||
    collectionDesign?.labelColor ||
    firstFillColor(settings.fill);

  primitives.push({
    t: "text",
    x: layout.width / 2,
    y:
      layout.offsetY +
      layout.qrCoreSize +
      bottomSpace * (isPrintLayout ? 0.62 : 0.6),
    text: label,
    fontSize,
    fontWeight: isPrintLayout || isCollectionFrame ? 700 : 600,
    fontFamily: FRAME_FONT_FAMILY,
    fill: labelColor,
    anchor: "middle",
  });
}

function addProofWatermark(
  primitives: RenderPrimitive[],
  width: number,
  baseHeight: number,
): number {
  const bandHeight = Math.max(56, Math.round(width * 0.12));
  const titleSize = Math.max(14, Math.min(22, Math.round(width * 0.028)));
  const subtitleSize = Math.max(
    10,
    Math.min(14, Math.round(width * 0.016)),
  );

  primitives.push(
    {
      t: "rect",
      x: 0,
      y: baseHeight,
      w: width,
      h: bandHeight,
      fill: { kind: "solid", colors: ["#f5f1ff"] },
    },
    {
      t: "text",
      x: width / 2,
      y: baseHeight + bandHeight * 0.34,
      text: PROOF_WATERMARK_TITLE,
      fontSize: titleSize,
      fontWeight: 700,
      fontFamily: FRAME_FONT_FAMILY,
      fill: "#4c1d95",
      anchor: "middle",
    },
    {
      t: "text",
      x: width / 2,
      y: baseHeight + bandHeight * 0.66,
      text: PROOF_WATERMARK_SUBTITLE,
      fontSize: subtitleSize,
      fontWeight: 500,
      fontFamily: FRAME_FONT_FAMILY,
      fill: "#534568",
      anchor: "middle",
    },
  );

  return bandHeight;
}

export function buildRenderPlan(
  qr: QRCode,
  settings: StyleSettings,
  options: BuildRenderPlanOptions = {},
): RenderPlan {
  const moduleCount = qr.modules.size;
  const quietZone = Math.max(MIN_QUIET_ZONE, Math.round(settings.quietZone));
  const totalModules = moduleCount + quietZone * 2;
  const exportSize = Math.max(1, Math.floor(settings.size));
  const layout = computeLayout(
    totalModules,
    quietZone,
    exportSize,
    getFrameSpacing(settings.frame),
  );
  const { cellSize, width, height, qrOriginX, qrOriginY } = layout;
  const primitives: RenderPrimitive[] = [];

  addFrameBasePrimitives(primitives, settings.frame, layout, settings);

  const candidateLogo = computeLogoGeometry(
    moduleCount,
    cellSize,
    quietZone,
    layout.offsetX,
    layout.offsetY,
    options.proofCenterMark ? PROOF_MARK : settings.logo,
  );
  let logoGeometry = candidateLogo;
  if (options.proofCenterMark && candidateLogo) {
    const { clearBox } = candidateLogo;
    const firstRow = Math.max(0, Math.floor((clearBox.y - qrOriginY) / cellSize));
    const lastRow = Math.min(moduleCount, Math.ceil((clearBox.y + clearBox.h - qrOriginY) / cellSize));
    const firstCol = Math.max(0, Math.floor((clearBox.x - qrOriginX) / cellSize));
    const lastCol = Math.min(moduleCount, Math.ceil((clearBox.x + clearBox.w - qrOriginX) / cellSize));
    for (let row = firstRow; row < lastRow; row++) {
      for (let col = firstCol; col < lastCol; col++) {
        if (qr.modules.isReserved(row, col)) logoGeometry = null;
      }
    }
  }
  const grainStrength = clamp(settings.grain, 0, 1);

  if (grainStrength > 0) {
    primitives.push({
      t: "grain",
      x: 0,
      y: 0,
      w: width,
      h: height,
      strength: grainStrength,
      seed: GRAIN_SEED,
    });
  }

  function canConnect(row: number, col: number) {
    return (
      row < moduleCount &&
      col < moduleCount &&
      !isFinderZone(row, col, moduleCount) &&
      !qr.modules.isReserved(row, col) &&
      Boolean(qr.modules.get(row, col)) &&
      !(
        logoGeometry &&
        boxesIntersect(
          {
            x: qrOriginX + col * cellSize,
            y: qrOriginY + row * cellSize,
            w: cellSize,
            h: cellSize,
          },
          logoGeometry.clearBox,
        )
      )
    );
  }

  for (let row = 0; row < moduleCount; row += 1) {
    for (let column = 0; column < moduleCount; column += 1) {
      if (!qr.modules.get(row, column)) {
        continue;
      }

      if (isFinderZone(row, column, moduleCount)) {
        continue;
      }

      const x = qrOriginX + column * cellSize;
      const y = qrOriginY + row * cellSize;

      if (
        logoGeometry &&
        boxesIntersect(
          { x, y, w: cellSize, h: cellSize },
          logoGeometry.clearBox,
        )
      ) {
        continue;
      }

      const isProtected =
        row === 6 ||
        column === 6 ||
        Boolean(qr.modules.isReserved(row, column));
      const effectiveShape: ModuleShape = isProtected
        ? settings.moduleShape === "rounded"
          ? "rounded"
          : "square"
        : settings.moduleShape;

      const connects =
        (effectiveShape === "rounded" || effectiveShape === "circuit") &&
        !isProtected;

      addModule(primitives, {
        shape: effectiveShape,
        x,
        y,
        cellSize,
        fill: settings.fill,
        row,
        column,
        moduleCount,
        halftoneStrength: settings.halftoneStrength,
        connectRight: connects && canConnect(row, column + 1),
        connectDown: connects && canConnect(row + 1, column),
      });
    }
  }

  const finderFill = settings.finderFill ?? settings.fill;

  for (const [row, column] of finderOrigins(moduleCount)) {
    addFinder(primitives, {
      x: qrOriginX + column * cellSize,
      y: qrOriginY + row * cellSize,
      cellSize,
      shape: settings.finderShape,
      fill: finderFill,
      background: settings.background,
    });
  }

  if (logoGeometry) {
    addLogoPrimitives(primitives, logoGeometry, settings.background);
  }

  addFrameLabelPrimitive(primitives, settings.frame, layout, settings);

  const proofBandHeight = options.proofWatermark
    ? addProofWatermark(primitives, width, height)
    : 0;
  const outputHeight = height + proofBandHeight;

  if (options.previewWatermark) {
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const x = width * (0.16 + col * 0.32 + (row % 2) * 0.035);
        const y = height * (0.13 + row * 0.185);
        const markSize = Math.min(width, height) * 0.047;
        primitives.push({
          t: "text",
          x,
          y,
          text: "Qora",
          fontSize: Math.min(width, height) * 0.064,
          fontWeight: 700,
          fontFamily: FRAME_FONT_FAMILY,
          fill: "#7448d8",
          anchor: "middle",
          opacity: 0.32,
          rotation: -27,
        }, {
          t: "image",
          x: x - markSize * 2.2,
          y: y + markSize * 0.25,
          w: markSize,
          h: markSize,
          dataUrl: PROOF_MARK.dataUrl,
          clip: "rounded",
          opacity: 0.4,
        });
      }
    }
  }

  return {
    size: Math.max(width, outputHeight),
    width,
    height: outputHeight,
    cellSize,
    moduleCount,
    background: settings.background,
    qrBox: {
      x: layout.offsetX,
      y: layout.offsetY,
      width: layout.qrCoreSize,
      height: layout.qrCoreSize,
      quietZone,
    },
    primitives,
  };
}
