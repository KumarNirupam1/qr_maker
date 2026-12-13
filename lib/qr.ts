import { create } from "qrcode";
import type { QRCode } from "qrcode";

export const QR_ERROR_CORRECTION = "H" as const;

export function createQrCode(text: string): QRCode {
  return create(text, { errorCorrectionLevel: QR_ERROR_CORRECTION });
}

export function downloadCanvasAsPng(
  canvas: HTMLCanvasElement,
  filename = "qr-studio.png",
): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not create the PNG file."));
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, "image/png");
  });
}
