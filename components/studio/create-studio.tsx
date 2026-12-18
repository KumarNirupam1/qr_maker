"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Link2, QrCode, ShieldCheck } from "lucide-react";
import type { QRCode } from "qrcode";

import { FramePicker } from "@/components/studio/frame-picker";
import { LogoUploader } from "@/components/studio/logo-uploader";
import { PayloadForm } from "@/components/studio/payload-form";
import { ScanBadge } from "@/components/studio/scan-badge";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { createQrCode, downloadCanvasAsPng } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";
import {
  buildSvgMarkup,
  downloadSvg,
  SVG_GRAIN_NOTICE,
} from "@/lib/render/svg";
import { runScanCheckAsync } from "@/lib/scan-client";
import { useStudioStore } from "@/lib/studio-store";
import type { StylePreset } from "@/lib/presets";
import {
  parseSettingsFromSearch,
  serializeSettingsToSearch,
} from "@/lib/url-state";
import type { ScanResult, StyleSettings } from "@/types";

const DENSE_CONTENT_THRESHOLD = 300;
const SCAN_CHECK_DEBOUNCE_MS = 300;
const PREVIEW_SIZE = 1024;
const PNG_EXPORT_SIZES = [1024, 2048] as const;

type QrState =
  | { qr: QRCode; error: null }
  | { qr: null; error: string | null };

interface CreateStudioProps {
  initialSettings?: StyleSettings;
  presets?: readonly StylePreset[];
}

export function CreateStudio({
  initialSettings,
  presets,
}: CreateStudioProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useStudioStore((state) => state.settings);
  const updateSettings = useStudioStore((state) => state.updateSettings);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isCheckingScan, setIsCheckingScan] = useState(false);
  const hydratedUrlRef = useRef(false);
  const lastSyncedSettingsRef = useRef<StyleSettings | null>(null);
  const hydrationVersion = useStudioStore((state) => state.hydrationVersion);

  useEffect(() => {
    const state = useStudioStore.getState();

    if (!hydratedUrlRef.current) {
      hydratedUrlRef.current = true;
      const parsed = parseSettingsFromSearch(
        window.location.search,
        initialSettings ?? state.settings,
      );

      if (parsed.found) {
        state.replaceSettings(parsed.settings);
        lastSyncedSettingsRef.current = parsed.settings;
      } else if (initialSettings) {
        state.replaceSettings(initialSettings);
        lastSyncedSettingsRef.current = initialSettings;
      } else {
        lastSyncedSettingsRef.current = state.settings;
      }
      return;
    }

    const current = useStudioStore.getState().settings;
    if (lastSyncedSettingsRef.current === current) {
      return;
    }

    lastSyncedSettingsRef.current = current;
    const query = serializeSettingsToSearch(current);
    const nextUrl = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;
    window.history.replaceState(window.history.state, "", nextUrl);
  }, [settings, initialSettings]);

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
    () =>
      qr
        ? buildRenderPlan(qr, { ...settings, size: PREVIEW_SIZE })
        : null,
    [qr, settings],
  );
  const exportPlan = useMemo(
    () => (qr ? buildRenderPlan(qr, settings) : null),
    [qr, settings],
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !plan) {
      setScanResult(null);
      setIsCheckingScan(false);
      return;
    }

    let cancelled = false;
    let debounceTimer: number | undefined;

    setIsCheckingScan(true);

    void drawRenderPlan(canvas, plan)
      .then(() => {
        if (cancelled) {
          return;
        }

        debounceTimer = window.setTimeout(() => {
          if (cancelled) {
            return;
          }

          void runScanCheckAsync(canvas, settings)
            .then((result) => {
              if (!cancelled) {
                setScanResult(result);
                setIsCheckingScan(false);
              }
            })
            .catch(() => {
              if (!cancelled) {
                setIsCheckingScan(false);
              }
            });
        }, SCAN_CHECK_DEBOUNCE_MS);
      })
      .catch(() => {
        if (!cancelled) {
          setIsCheckingScan(false);
        }
      });

    return () => {
      cancelled = true;
      if (debounceTimer !== undefined) {
        window.clearTimeout(debounceTimer);
      }
    };
  }, [plan, settings]);

  async function handleDownload() {
    if (!exportPlan) {
      return;
    }

    setDownloadError(null);
    setIsDownloading(true);

    try {
      const exportCanvas = document.createElement("canvas");
      await drawRenderPlan(exportCanvas, exportPlan);
      await downloadCanvasAsPng(
        exportCanvas,
        `qr-studio-${exportPlan.width}x${exportPlan.height}.png`,
      );
    } catch (cause) {
      setDownloadError(
        cause instanceof Error ? cause.message : "Could not download the PNG.",
      );
    } finally {
      setIsDownloading(false);
    }
  }

  function handleSvgDownload() {
    if (!exportPlan) {
      return;
    }

    setDownloadError(null);

    try {
      downloadSvg(
        buildSvgMarkup(exportPlan),
        `qr-studio-${exportPlan.width}x${exportPlan.height}.svg`,
      );
    } catch (cause) {
      setDownloadError(
        cause instanceof Error ? cause.message : "Could not download the SVG.",
      );
    }
  }

  async function handleCopyShareLink() {
    setShareError(null);

    try {
      const query = serializeSettingsToSearch(settings);
      const shareUrl = `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ""}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch (cause) {
      setShareError(
        cause instanceof Error
          ? cause.message
          : "Could not copy the share link.",
      );
    }
  }

  const characterCount = settings.text.trim().length;
  const isDense = characterCount > DENSE_CONTENT_THRESHOLD;
  const isScanFailed = scanResult?.status === "failed";
  const canPrimaryDownload =
    exportPlan !== null && !isDownloading && !isScanFailed;
  const canDownloadSvg = exportPlan !== null && !isScanFailed;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-baseline justify-between gap-3">
              <CardTitle>Content</CardTitle>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {characterCount} chars
              </span>
            </div>
            <CardDescription>
              Choose what people will see when they scan.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <PayloadForm
              key={hydrationVersion}
              onPayloadChange={() => setDownloadError(null)}
            />
            {isDense && !error ? (
              <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-400">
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
          </CardContent>
          <CardFooter className="justify-between gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              High error correction (H)
            </span>
            <span>Runs in your browser</span>
          </CardFooter>
        </Card>

        <StyleControls presets={presets} />

        <FramePicker />

        <LogoUploader />
      </div>

      <Card className="lg:sticky lg:top-6">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Preview</CardTitle>
            {plan ? (
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {plan.moduleCount}×{plan.moduleCount} · ECC H
              </span>
            ) : null}
          </div>
          <CardDescription>
            Live browser render and multi-scale scan verification.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-border bg-white p-6 sm:p-10">
            {plan ? (
              <canvas
                ref={canvasRef}
                width={1024}
                height={1024}
                role="img"
                aria-label={`QR code preview for ${settings.text.trim()}`}
                className="h-auto w-auto max-h-[340px] max-w-full object-contain"
              />
            ) : (
              <div className="flex max-w-[24ch] flex-col items-center gap-3 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <QrCode className="size-6" aria-hidden="true" />
                </span>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {error ?? "Enter valid details to generate a QR code."}
                </p>
              </div>
            )}
          </div>

          {plan ? (
            <ScanBadge result={scanResult} isChecking={isCheckingScan} />
          ) : null}
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-3 border-t bg-muted/30 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <ToggleGroup
                value={[String(settings.size)]}
                onValueChange={(value) => {
                  const nextSize = Number(value[0]);
                  if (
                    PNG_EXPORT_SIZES.includes(
                      nextSize as (typeof PNG_EXPORT_SIZES)[number],
                    )
                  ) {
                    updateSettings({ size: nextSize });
                  }
                }}
                variant="outline"
                spacing={0}
                aria-label="Export size"
                className="h-10"
              >
                {PNG_EXPORT_SIZES.map((size) => (
                  <ToggleGroupItem
                    key={size}
                    value={String(size)}
                    className="h-10 px-3 text-xs"
                  >
                    {size}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>

              <Button
                type="button"
                size="lg"
                onClick={handleDownload}
                disabled={!canPrimaryDownload}
                className="h-10 px-4"
              >
                <Download className="size-4" aria-hidden="true" />
                {isDownloading ? "Preparing PNG…" : "Download PNG"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleSvgDownload}
                disabled={!canDownloadSvg}
                className="h-10 px-4"
              >
                <Download className="size-4" aria-hidden="true" />
                Download SVG
              </Button>

              {isScanFailed && exportPlan ? (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="h-10 px-3 text-xs"
                >
                  Download anyway
                </Button>
              ) : null}

              <Button
                type="button"
                variant="ghost"
                size="lg"
                onClick={handleCopyShareLink}
                className="h-10 px-3 text-xs"
              >
                {copiedLink ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Link2 className="size-4" aria-hidden="true" />
                )}
                {copiedLink ? "Link copied" : "Copy link"}
              </Button>
            </div>
          </div>

          <div className="flex max-w-[260px] flex-col gap-1 sm:items-end sm:text-right">
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              {exportPlan
                ? `${exportPlan.width} × ${exportPlan.height} px · PNG / SVG`
                : "PNG / SVG"}
            </p>
            {settings.grain > 0 && exportPlan ? (
              <p className="text-xs text-muted-foreground">
                {SVG_GRAIN_NOTICE}
              </p>
            ) : null}
            {downloadError ? (
              <p role="alert" className="text-xs text-destructive">
                {downloadError}
              </p>
            ) : null}
            {shareError ? (
              <p role="alert" className="text-xs text-destructive">
                {shareError}
              </p>
            ) : null}
            {!downloadError && !shareError ? (
              <p className="text-xs text-muted-foreground">
                Test a printout before bulk printing. Selected size applies to
                PNG and SVG.
              </p>
            ) : null}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
