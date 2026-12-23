export const PDF_PRINT_DPI = 300;
export const PDF_DEFAULT_TITLE = "Qora";

export type PdfImageFilter = "FlateDecode";

export interface PdfImageInput {
  width: number;
  height: number;
  rgb: Uint8Array;
  filter?: PdfImageFilter;
  dpi?: number;
  title?: string;
}

function formatPdfNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return "0";
  }

  return String(Math.round(value * 1000) / 1000);
}

function escapePdfText(value: string): string {
  return value.replace(/[\\()]/g, (character) => `\\${character}`);
}

function encodeAscii(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;

  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }

  return output;
}

export function imageDataToRgb(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8Array {
  if (data.length !== width * height * 4) {
    throw new Error("Image data does not match the supplied dimensions.");
  }

  const rgb = new Uint8Array(width * height * 3);

  for (
    let source = 0, target = 0;
    source < data.length;
    source += 4, target += 3
  ) {
    rgb[target] = data[source];
    rgb[target + 1] = data[source + 1];
    rgb[target + 2] = data[source + 2];
  }

  return rgb;
}

export function buildPdfFromImage({
  width,
  height,
  rgb,
  filter,
  dpi = PDF_PRINT_DPI,
  title = PDF_DEFAULT_TITLE,
}: PdfImageInput): Uint8Array {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1
  ) {
    throw new Error("PDF image dimensions must be positive integers.");
  }

  if (!Number.isFinite(dpi) || dpi <= 0) {
    throw new Error("PDF DPI must be a positive number.");
  }

  if (rgb.length !== width * height * 3) {
    throw new Error("RGB data does not match the supplied dimensions.");
  }

  const pageWidth = formatPdfNumber((width * 72) / dpi);
  const pageHeight = formatPdfNumber((height * 72) / dpi);
  const contentBytes = encodeAscii(
    `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`,
  );
  const chunks: Uint8Array[] = [];
  const objectOffsets: number[] = [];
  let byteLength = 0;

  function push(bytes: Uint8Array): void {
    chunks.push(bytes);
    byteLength += bytes.length;
  }

  function startObject(id: number): void {
    objectOffsets[id] = byteLength;
    push(encodeAscii(`${id} 0 obj\n`));
  }

  function endObject(): void {
    push(encodeAscii("endobj\n"));
  }

  function writeStreamObject(
    id: number,
    dictionary: string,
    data: Uint8Array,
  ): void {
    startObject(id);
    const dictionaryPrefix = dictionary ? `${dictionary} ` : "";
    push(
      encodeAscii(
        `<< ${dictionaryPrefix}/Length ${data.length} >>\nstream\n`,
      ),
    );
    push(data);
    push(encodeAscii("\nendstream\n"));
    endObject();
  }

  push(
    new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2,
      0xe3, 0xcf, 0xd3, 0x0a,
    ]),
  );

  startObject(1);
  push(encodeAscii("<< /Type /Catalog /Pages 2 0 R >>\n"));
  endObject();

  startObject(2);
  push(encodeAscii("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\n"));
  endObject();

  startObject(3);
  push(
    encodeAscii(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\n`,
    ),
  );
  endObject();

  const filterEntry = filter ? ` /Filter /${filter}` : "";
  writeStreamObject(
    4,
    `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8${filterEntry}`,
    rgb,
  );

  writeStreamObject(5, "", contentBytes);

  startObject(6);
  push(
    encodeAscii(
      `<< /Title (${escapePdfText(title)}) /Producer (Qora) >>\n`,
    ),
  );
  endObject();

  const xrefOffset = byteLength;
  push(encodeAscii("xref\n0 7\n0000000000 65535 f \n"));

  for (let id = 1; id <= 6; id += 1) {
    const offset = objectOffsets[id] ?? 0;
    push(encodeAscii(`${String(offset).padStart(10, "0")} 00000 n \n`));
  }

  push(
    encodeAscii(
      `trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
    ),
  );

  return concatBytes(chunks);
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

export async function compressRgbForPdf(
  rgb: Uint8Array,
): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") {
    return null;
  }

  try {
    const stream = new Blob([toArrayBuffer(rgb)])
      .stream()
      .pipeThrough(new CompressionStream("deflate"));
    const buffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

export async function buildCanvasPdf(canvas: HTMLCanvasElement): Promise<Blob> {
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas rendering is not supported in this browser.");
  }

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const rgb = imageDataToRgb(imageData.data, canvas.width, canvas.height);
  const compressed = await compressRgbForPdf(rgb);
  const pdf = buildPdfFromImage({
    width: canvas.width,
    height: canvas.height,
    rgb: compressed ?? rgb,
    filter: compressed ? "FlateDecode" : undefined,
    dpi: PDF_PRINT_DPI,
    title: PDF_DEFAULT_TITLE,
  });
  return new Blob([toArrayBuffer(pdf)], { type: "application/pdf" });
}

export async function downloadCanvasAsPdf(
  canvas: HTMLCanvasElement,
  filename = "qr-studio.pdf",
): Promise<void> {
  const blob = await buildCanvasPdf(canvas);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
