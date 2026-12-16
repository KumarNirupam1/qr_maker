import jsQR from "jsqr";

import type {
  ScanWorkerRequest,
  ScanWorkerResponse,
} from "@/lib/scan-worker-protocol";

interface WorkerScope {
  onmessage: ((event: MessageEvent<ScanWorkerRequest>) => void) | null;
  postMessage: (message: ScanWorkerResponse) => void;
}

const scope = self as unknown as WorkerScope;

function scaledDimension(value: number, scale: number): number {
  return Math.max(1, Math.round(value * scale));
}

function decodeBuffer(
  buffer: ArrayBuffer,
  width: number,
  height: number,
): string | null {
  const result = jsQR(new Uint8ClampedArray(buffer), width, height, {
    inversionAttempts: "dontInvert",
  });

  return result ? result.data : null;
}

scope.onmessage = (event) => {
  const message = event.data;
  const width50 = scaledDimension(message.width, 0.5);
  const height50 = scaledDimension(message.height, 0.5);
  const width25 = scaledDimension(message.width, 0.25);
  const height25 = scaledDimension(message.height, 0.25);

  const response: ScanWorkerResponse = {
    id: message.id,
    fullDecoded: decodeBuffer(message.full, message.width, message.height),
    scale50Decoded: decodeBuffer(message.scale50, width50, height50),
    scale25Decoded: decodeBuffer(message.scale25, width25, height25),
    blurDecoded: decodeBuffer(message.blur, message.width, message.height),
  };

  scope.postMessage(response);
};
