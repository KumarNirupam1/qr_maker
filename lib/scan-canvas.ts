export function getCanvasImageData(
  canvas: HTMLCanvasElement,
): ImageData | null {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || canvas.width <= 0 || canvas.height <= 0) {
    return null;
  }

  return context.getImageData(0, 0, canvas.width, canvas.height);
}

export function createVariantCanvas(
  source: HTMLCanvasElement,
  scale: number,
  filter?: string,
): HTMLCanvasElement | null {
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;

  const context = offscreen.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return null;
  }

  context.imageSmoothingEnabled = true;
  if (filter && "filter" in context) {
    context.filter = filter;
  }
  context.drawImage(source, 0, 0, width, height);

  return offscreen;
}
