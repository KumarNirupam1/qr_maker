import type { RenderPlan } from "@/lib/render/plan";
import type { Fill } from "@/types";

const FALLBACK_COLOR = "#000000";

function resolveFill(
  context: CanvasRenderingContext2D,
  fill: Fill,
  size: number,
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
  const length =
    Math.abs(size * directionX) + Math.abs(size * directionY);
  const center = size / 2;
  const gradient = context.createLinearGradient(
    center - (directionX * length) / 2,
    center - (directionY * length) / 2,
    center + (directionX * length) / 2,
    center + (directionY * length) / 2,
  );

  fill.colors.forEach((color, index) => {
    gradient.addColorStop(index / (fill.colors.length - 1), color);
  });

  cache.set(fill, gradient);

  return gradient;
}

export function drawRenderPlan(
  canvas: HTMLCanvasElement,
  plan: RenderPlan,
): void {
  canvas.width = plan.size;
  canvas.height = plan.size;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas rendering is not supported in this browser.");
  }

  const cache = new Map<Fill, string | CanvasGradient>();

  context.clearRect(0, 0, plan.size, plan.size);
  context.fillStyle = resolveFill(context, plan.background, plan.size, cache);
  context.fillRect(0, 0, plan.size, plan.size);

  for (const primitive of plan.primitives) {
    context.fillStyle = resolveFill(
      context,
      primitive.fill,
      plan.size,
      cache,
    );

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
