import type { RenderPlan } from "@/lib/render/plan";
import type { Fill } from "@/types";

const FALLBACK_COLOR = "#000000";
const MAX_IMAGE_CACHE = 12;
const imageCache = new Map<string, HTMLImageElement>();
const GRAIN_TILE_SIZE = 128;
const MAX_GRAIN_OPACITY = 0.12;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function createGrainPattern(
  context: CanvasRenderingContext2D,
  strength: number,
  seed: number,
): CanvasPattern | null {
  if (typeof document === "undefined") {
    return null;
  }

  const tile = document.createElement("canvas");
  tile.width = GRAIN_TILE_SIZE;
  tile.height = GRAIN_TILE_SIZE;

  const tileContext = tile.getContext("2d");
  if (!tileContext) {
    return null;
  }

  const imageData = tileContext.createImageData(
    GRAIN_TILE_SIZE,
    GRAIN_TILE_SIZE,
  );
  const random = createSeededRandom(seed);
  const speckleThreshold = 0.14 + 0.12 * Math.min(1, Math.max(0, strength));

  for (let offset = 0; offset < imageData.data.length; offset += 4) {
    const isSpeck = random() < speckleThreshold;
    if (!isSpeck) {
      continue;
    }

    imageData.data[offset] = 20;
    imageData.data[offset + 1] = 20;
    imageData.data[offset + 2] = 20;
    imageData.data[offset + 3] = Math.floor(random() * 255);
  }

  tileContext.putImageData(imageData, 0, 0);
  return context.createPattern(tile, "repeat");
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(dataUrl);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      if (imageCache.size >= MAX_IMAGE_CACHE) {
        const firstKey = imageCache.keys().next().value;
        if (firstKey !== undefined) {
          imageCache.delete(firstKey);
        }
      }
      imageCache.set(dataUrl, image);
      resolve(image);
    };
    image.onerror = () => {
      reject(new Error("Could not load the logo image."));
    };
    image.src = dataUrl;
  });
}

function resolveFill(
  context: CanvasRenderingContext2D,
  fill: Fill,
  width: number,
  height: number,
  cache: Map<Fill, string | CanvasGradient>,
): string | CanvasGradient {
  if (fill.kind === "solid" || fill.colors.length < 2) {
    return fill.colors[0] ?? FALLBACK_COLOR;
  }

  const cached = cache.get(fill);

  if (cached) {
    return cached;
  }

  const angle = ((fill.angle ?? 45) * Math.PI) / 180;
  const directionX = Math.cos(angle);
  const directionY = Math.sin(angle);
  const length = Math.abs(width * directionX) + Math.abs(height * directionY);
  const centerX = width / 2;
  const centerY = height / 2;
  const gradient = context.createLinearGradient(
    centerX - (directionX * length) / 2,
    centerY - (directionY * length) / 2,
    centerX + (directionX * length) / 2,
    centerY + (directionY * length) / 2,
  );

  fill.colors.forEach((color, index) => {
    gradient.addColorStop(index / (fill.colors.length - 1), color);
  });

  cache.set(fill, gradient);

  return gradient;
}

export async function drawRenderPlan(
  canvas: HTMLCanvasElement,
  plan: RenderPlan,
): Promise<void> {
  const imagePrimitives = plan.primitives.filter(
    (primitive): primitive is Extract<typeof primitive, { t: "image" }> =>
      primitive.t === "image",
  );
  const loadedImages = new Map<string, HTMLImageElement>();

  for (const imagePrimitive of imagePrimitives) {
    if (!loadedImages.has(imagePrimitive.dataUrl)) {
      loadedImages.set(
        imagePrimitive.dataUrl,
        await loadImage(imagePrimitive.dataUrl),
      );
    }
  }

  canvas.width = plan.width;
  canvas.height = plan.height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas rendering is not supported in this browser.");
  }

  const cache = new Map<Fill, string | CanvasGradient>();

  context.clearRect(0, 0, plan.width, plan.height);
  context.fillStyle = resolveFill(
    context,
    plan.background,
    plan.width,
    plan.height,
    cache,
  );
  context.fillRect(0, 0, plan.width, plan.height);

  for (const primitive of plan.primitives) {
    if (primitive.t === "grain") {
      const pattern = createGrainPattern(
        context,
        primitive.strength,
        primitive.seed,
      );

      if (pattern) {
        context.save();
        context.globalAlpha =
          MAX_GRAIN_OPACITY * Math.min(1, Math.max(0, primitive.strength));
        context.fillStyle = pattern;
        context.fillRect(primitive.x, primitive.y, primitive.w, primitive.h);
        context.restore();
      }
      continue;
    }

    if (primitive.t === "image") {
      const img = loadedImages.get(primitive.dataUrl);
      if (!img) {
        continue;
      }

      context.save();
      context.globalAlpha = primitive.opacity ?? 1;
      if (primitive.clip === "circle") {
        context.beginPath();
        context.arc(
          primitive.x + primitive.w / 2,
          primitive.y + primitive.h / 2,
          Math.min(primitive.w, primitive.h) / 2,
          0,
          Math.PI * 2,
        );
        context.clip();
      } else if (primitive.clip === "rounded") {
        context.beginPath();
        context.roundRect(
          primitive.x,
          primitive.y,
          primitive.w,
          primitive.h,
          primitive.radius ?? primitive.w * 0.16,
        );
        context.clip();
      }

      context.drawImage(img, primitive.x, primitive.y, primitive.w, primitive.h);
      context.restore();
      continue;
    }

    if (primitive.t === "text") {
      context.save();
      context.globalAlpha = primitive.opacity ?? 1;
      context.translate(primitive.x, primitive.y);
      context.rotate(((primitive.rotation ?? 0) * Math.PI) / 180);
      context.fillStyle = primitive.fill;
      context.font = `${primitive.fontWeight} ${primitive.fontSize}px ${primitive.fontFamily}`;
      context.textAlign =
        primitive.anchor === "middle"
          ? "center"
          : primitive.anchor === "end"
            ? "right"
            : "left";
      context.textBaseline = "middle";
      context.fillText(primitive.text, 0, 0);
      context.restore();
      continue;
    }

    context.fillStyle = resolveFill(
      context,
      primitive.fill,
      plan.width,
      plan.height,
      cache,
    );

    if (primitive.t === "path") {
      context.fill(new Path2D(primitive.d));
      continue;
    }

    if (primitive.t === "circle") {
      context.beginPath();
      context.arc(primitive.cx, primitive.cy, primitive.r, 0, Math.PI * 2);
      context.fill();
      continue;
    }

    if (primitive.radius && primitive.radius > 0) {
      context.beginPath();
      context.roundRect(
        primitive.x,
        primitive.y,
        primitive.w,
        primitive.h,
        primitive.radius,
      );
      context.fill();
      continue;
    }

    context.fillRect(primitive.x, primitive.y, primitive.w, primitive.h);
  }
}
