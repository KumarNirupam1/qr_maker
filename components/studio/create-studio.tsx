"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, QrCode, ShieldCheck } from "lucide-react";
import type { QRCode } from "qrcode";

import { StyleControls } from "@/components/studio/style-controls";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createQrCode, downloadCanvasAsPng } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";
import { useStudioStore } from "@/lib/studio-store";

const DENSE_CONTENT_THRESHOLD = 300;

type QrState =
  | { qr: QRCode; error: null }
  | { qr: null; error: string | null };

export function CreateStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useStudioStore((state) => state.settings);
  const setText = useStudioStore((state) => state.setText);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const { qr, error } = useMemo<QrState>(() => {
    if (!settings.text.trim()) {
      return { qr: null, error: null };
    }

    try {
      return { qr: createQrCode(settings.text.trim()), error: null };
    } catch (cause) {
      return {
        qr: null,
        error:
          cause instanceof Error
            ? cause.message
            : "This content is too long to encode.",
      };
    }
  }, [settings.text]);

  const plan = useMemo(
    () => (qr ? buildRenderPlan(qr, settings) : null),
    [qr, settings],
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !plan) {
      return;
    }

    drawRenderPlan(canvas, plan);
  }, [plan]);

  async function handleDownload() {
    const canvas = canvasRef.current;

    if (!canvas || !plan) {
      return;
    }

    setDownloadError(null);
    setIsDownloading(true);

    try {
      await downloadCanvasAsPng(canvas);
    } catch (cause) {
      setDownloadError(
        cause instanceof Error ? cause.message : "Could not download the PNG.",
      );
    } finally {
      setIsDownloading(false);
    }
  }

  const characterCount = settings.text.trim().length;
  const isDense = characterCount > DENSE_CONTENT_THRESHOLD;
  const canDownload = plan !== null && !isDownloading;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Content</CardTitle>
            <CardDescription>
              Choose what people will see when they scan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor="qr-content">Link or text</Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {characterCount} characters
                </span>
              </div>
              <Input
                id="qr-content"
                value={settings.text}
                onChange={(event) => {
                  setText(event.target.value);
                  setDownloadError(null);
                }}
                placeholder="https://example.com"
                autoComplete="off"
                spellCheck={false}
                aria-describedby="qr-content-help"
                className="h-10 px-3"
              />
              <p
                id="qr-content-help"
                className="text-xs leading-relaxed text-muted-foreground"
              >
                Enter a URL, a message, or contact details. The code updates as
                you type.
              </p>
              {isDense && !error ? (
                <p className="text-xs leading-relaxed text-amber-600 dark:text-amber-400">
                  Longer content makes a denser code. Keep it short for the most
                  reliable scans.
                </p>
              ) : null}
              {error ? (
                <p
                  role="alert"
                  className="text-xs leading-relaxed text-destructive"
                >
                  {error}
                </p>
              ) : null}
            </div>
          </CardContent>
          <CardFooter className="justify-between gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              High error correction (H)
            </span>
            <span>Runs in your browser</span>
          </CardFooter>
        </Card>

        <StyleControls />
      </div>

      <Card className="lg:sticky lg:top-6">
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>
            Scan with your phone to verify before downloading.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-border/70 bg-white p-6 sm:p-10">
            {plan ? (
              <canvas
                ref={canvasRef}
                width={1024}
                height={1024}
                role="img"
                aria-label={`QR code preview for ${settings.text.trim()}`}
                className="h-auto w-full max-w-[340px]"
              />
            ) : (
              <div className="flex max-w-[24ch] flex-col items-center gap-3 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <QrCode className="size-6" aria-hidden="true" />
                </span>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {error ?? "Enter a link or some text to generate a QR code."}
                </p>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3 border-t bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            size="lg"
            onClick={handleDownload}
            disabled={!canDownload}
            className="h-10 px-4"
          >
            <Download className="size-4" aria-hidden="true" />
            {isDownloading ? "Preparing PNG…" : "Download PNG"}
          </Button>
          <div className="flex flex-col gap-1 sm:items-end">
            <p className="text-xs text-muted-foreground tabular-nums">
              {plan ? `${plan.size} × ${plan.size} px · PNG` : "PNG"}
            </p>
            {downloadError ? (
              <p role="alert" className="text-xs text-destructive">
                {downloadError}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Test a printout before bulk printing.
              </p>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
