import "server-only";

import { isRecord } from "@/lib/dodo/validation";

export const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export type JsonPostCheck =
  | "ok"
  | "forbidden"
  | "unsupported_media_type";

export function checkJsonPostRequest(request: Request): JsonPostCheck {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    return "unsupported_media_type";
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return "ok";
  }

  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    return originUrl.origin === requestUrl.origin ? "ok" : "forbidden";
  } catch {
    return "forbidden";
  }
}

export async function readJsonObject(
  request: Request,
  maxBytes = 4_096,
): Promise<Record<string, unknown> | null> {
  const rawBody = await readTextBody(request, maxBytes);
  if (rawBody === null) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(rawBody);
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}

export async function readTextBody(
  request: Request,
  maxBytes: number,
): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) {
    return "";
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(body);
}
