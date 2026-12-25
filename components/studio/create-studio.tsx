"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  Link2,
  Loader2,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import type { QRCode } from "qrcode";

import {
  ExportDialog,
  type ExportDownloadOptions,
} from "@/components/studio/export-dialog";
import { FramePicker } from "@/components/studio/frame-picker";
import { LogoUploader } from "@/components/studio/logo-uploader";
import { PayloadForm } from "@/components/studio/payload-form";
import { ScanBadge } from "@/components/studio/scan-badge";
import { StudioPanel } from "@/components/studio/studio-panel";
import { StyleControls } from "@/components/studio/style-controls";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  PAID_PNG_SIZES,
  canExportFormat,
  canExportPngSize,
  getDefaultPngSize,
  isPaidPlan,
} from "@/lib/entitlements";
import { isCollectionFrameKind } from "@/lib/frame-kinds";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import {
  buildCheckedExport,
  downloadExport,
  ExportScanError,
} from "@/lib/render/export";
import { buildKitArchive, type KitProgress } from "@/lib/render/kit-export";
import { buildRenderPlan, type RenderPlan } from "@/lib/render/plan";
import { runScanCheckAsync } from "@/lib/scan-client";
import { useStudioStore } from "@/lib/studio-store";
import { useLicensePlan } from "@/lib/use-license-plan";
import {
  parseSettingsFromSearch,
  serializeSettingsToSearch,
} from "@/lib/url-state";
import { cn } from "@/lib/utils";
import type { ScanResult, StyleSettings } from "@/types";

const DENSE_CONTENT_THRESHOLD = 300;
const SCAN_CHECK_DEBOUNCE_MS = 300;
const PREVIEW_SIZE = 1024;
const DEFAULT_PAID_EXPORT_SIZE = PAID_PNG_SIZES[PAID_PNG_SIZES.length - 1];

type QrState =
  | { qr: QRCode; error: null }
  | { qr: null; error: string | null };

interface CreateStudioProps {
  initialSettings?: StyleSettings;
  checkoutEnabled?: boolean;
}

function safeFilename(value: string): string {
  const cleaned = value
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .slice(0, 80);
  return cleaned || "Untitled 1";
}

export function CreateStudio({
  initialSettings,
  checkoutEnabled = false,
}: CreateStudioProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useStudioStore((state) => state.settings);
  const updateSettings = useStudioStore((state) => state.updateSettings);
  const licensePlan = useLicensePlan();
  const isPaid = isPaidPlan(licensePlan);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isBuildingKit, setIsBuildingKit] = useState(false);
  const [kitProgress, setKitProgress] = useState<KitProgress | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isCheckingScan, setIsCheckingScan] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const hydratedUrlRef = useRef(false);
  const lastSyncedSettingsRef = useRef<StyleSettings | null>(null);
  const hydrationVersion = useStudioStore((state) => state.hydrationVersion);

  const closeExportDialog = useCallback(() => {
    setIsExportDialogOpen(false);
  }, []);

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
  const visiblePlan = useMemo(() => {
    if (!qr) {
      return null;
    }
    return buildRenderPlan(
      qr,
      { ...settings, size: PREVIEW_SIZE },
      { watermark: !isPaid },
    );
  }, [isPaid, qr, settings]);
  const exportPlan = useMemo(() => {
    if (!qr) {
      return null;
    }

    const exportSize =
      PAID_PNG_SIZES.find((size) => size === settings.size) ??
      DEFAULT_PAID_EXPORT_SIZE;

    return buildRenderPlan(qr, { ...settings, size: exportSize });
  }, [qr, settings]);
  const proofPlan = useMemo(
    () =>
      qr
        ? buildRenderPlan(
            qr,
            { ...settings, size: getDefaultPngSize("free") },
            { watermark: true },
          )
        : null,
    [qr, settings],
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !plan || !visiblePlan) {
      setScanResult(null);
      setIsCheckingScan(false);
      setIsRendering(false);
      return;
    }

    let cancelled = false;
    let debounceTimer: number | undefined;

    setIsRendering(true);
    setIsCheckingScan(true);
    setScanResult(null);

    void drawRenderPlan(canvas, visiblePlan)
      .then(() => {
        if (cancelled) {
          return;
        }

        setIsRendering(false);

        debounceTimer = window.setTimeout(() => {
          if (cancelled) {
            return;
          }

          const checkedCanvas =
            visiblePlan === plan ? canvas : document.createElement("canvas");
          const ready =
            checkedCanvas === canvas
              ? Promise.resolve()
              : drawRenderPlan(checkedCanvas, plan);
          void ready
            .then(() => runScanCheckAsync(checkedCanvas, settings))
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
          setIsRendering(false);
          setIsCheckingScan(false);
        }
      });

    return () => {
      cancelled = true;
      if (debounceTimer !== undefined) {
        window.clearTimeout(debounceTimer);
      }
    };
  }, [plan, settings, visiblePlan]);

  const hasProFeature =
    settings.artisticStyle !== "none" ||
    isCollectionFrameKind(settings.frame.kind);

  async function handleDownload({
    format,
    filename,
    size,
  }: ExportDownloadOptions) {
    if (
      !qr ||
      !plan ||
      !canExportFormat(licensePlan, format) ||
      !canExportPngSize(licensePlan, size) ||
      (hasProFeature && licensePlan !== "pro")
    ) {
      return;
    }

    setDownloadError(null);
    setIsDownloading(true);

    try {
      let finalPlan: RenderPlan = buildRenderPlan(
        qr,
        { ...settings, size },
        { watermark: !isPaid },
      );
      let file: Blob;
      try {
        file = await buildCheckedExport(finalPlan, settings, format);
      } catch (cause) {
        if (
          isPaid ||
          !(cause instanceof ExportScanError) ||
          !finalPlan.primitives.some((item) => item.t === "image")
        ) {
          throw cause;
        }
        finalPlan = buildRenderPlan(
          qr,
          { ...settings, logo: undefined, size },
          { watermark: true },
        );
        file = await buildCheckedExport(finalPlan, settings, format);
      }
      downloadExport(file, `${safeFilename(filename)}.${format}`);
      setIsExportDialogOpen(false);
    } catch (cause) {
      setDownloadError(
        cause instanceof Error ? cause.message : "Could not download the file.",
      );
    } finally {
      setIsDownloading(false);
    }
  }

  async function handleDownloadKit() {
    if (licensePlan !== "pro" || !qr) {
      return;
    }

    setDownloadError(null);
    setIsBuildingKit(true);
    setKitProgress({ completed: 0, total: 1, label: "Preparing collection" });

    try {
      const result = await buildKitArchive({
        qr,
        settings,
        onProgress: setKitProgress,
      });
      const frame =
        settings.frame.kind === "none" ? "no-frame" : settings.frame.kind;
      downloadExport(result.blob, `qora-pro-${frame}.zip`);
      setIsExportDialogOpen(false);
    } catch (cause) {
      setDownloadError(
        cause instanceof Error
          ? cause.message
          : "Could not build the Pro collection ZIP.",
      );
      setIsExportDialogOpen(false);
    } finally {
      setIsBuildingKit(false);
      setKitProgress(null);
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
  const downloadablePlan = isPaid ? exportPlan : proofPlan;
  const paidExportSize =
    PAID_PNG_SIZES.find((size) => size === settings.size) ??
    DEFAULT_PAID_EXPORT_SIZE;
  const isExporting = isDownloading || isBuildingKit;
  const isBusy = isRendering || isCheckingScan;
  const canPrimaryDownload =
    downloadablePlan !== null &&
    !isExporting &&
    !isRendering &&
    !isCheckingScan &&
    !isScanFailed;

  return (
    <>
      <div className="grid gap-4 xl:gap-6">
        <StudioPanel
          step="01"
          title="Content"
          description="Choose what people see when they scan, then enter the details."
          headerAction={
            <span className="inline-flex items-center rounded-full border border-hairline/70 bg-white/55 px-2.5 py-1 font-mono text-[11px] text-muted-foreground tabular-nums">
              {characterCount} chars
            </span>
          }
          footer={
            <span className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="size-3.5 text-qora"
                  aria-hidden="true"
                />
                High error correction (H)
              </span>
              <span>Runs in your browser</span>
            </span>
          }
        >
          <div className="grid gap-5">
            <PayloadForm
              key={hydrationVersion}
              onPayloadChange={() => setDownloadError(null)}
            />
            {isDense && !error ? (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
                Longer content makes a denser code. Keep it short for the most
                reliable scans.
              </p>
            ) : null}
            {error ? (
              <p
                role="alert"
                className="rounded-xl bg-destructive/8 px-3 py-2 text-[11px] leading-relaxed text-destructive"
              >
                {error}
              </p>
            ) : null}
          </div>
        </StudioPanel>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-start xl:gap-6">
          <Tabs
            defaultValue="style"
            className="row-start-2 min-w-0 gap-3 lg:col-start-1 lg:row-start-1"
          >
            <TabsList
              aria-label="Customization tools"
              className="grid w-full grid-cols-3 rounded-xl bg-qora-soft/80 group-data-horizontal/tabs:h-11"
            >
              <TabsTrigger value="style">Style</TabsTrigger>
              <TabsTrigger value="logo">Logo</TabsTrigger>
              <TabsTrigger value="frame">Frame</TabsTrigger>
            </TabsList>
            <TabsContent value="style">
              <StyleControls />
            </TabsContent>
            <TabsContent value="logo" keepMounted>
              <LogoUploader />
            </TabsContent>
            <TabsContent value="frame">
              <FramePicker checkoutEnabled={checkoutEnabled} />
            </TabsContent>
          </Tabs>

        <section className="glass row-start-1 min-w-0 overflow-hidden rounded-[1.5rem] text-ink lg:sticky lg:top-24 lg:col-start-2">
          <header className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase">
                Live output
              </p>
              <h2 className="mt-1.5 font-display text-2xl leading-none font-semibold tracking-[-0.04em]">
                Preview
              </h2>
              <p className="mt-2 max-w-[38ch] text-xs leading-relaxed text-muted-foreground">
                Live browser render with four-scale ScanCheck verification.
              </p>
            </div>
            {plan ? (
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="inline-flex items-center rounded-full border border-emerald-600/15 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.04em] text-emerald-800 uppercase">
                  ECC H
                </span>
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {plan.moduleCount}×{plan.moduleCount}
                </span>
              </div>
            ) : null}
          </header>

          <div className="grid gap-4 px-4 pb-5 sm:px-6 sm:pb-6">
            <div className="relative flex h-[clamp(13rem,42svh,31rem)] w-full items-center justify-center overflow-hidden rounded-[1.25rem] border border-white/85 bg-white p-3 sm:p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(109,74,255,0.10),transparent_40%),radial-gradient(circle_at_90%_90%,rgba(155,216,255,0.24),transparent_45%)]"
              />
              {plan ? (
                <canvas
                  ref={canvasRef}
                  width={1024}
                  height={1024}
                  role="img"
                  aria-label={`QR code preview for ${settings.text.trim()}`}
                  className="relative z-[1] h-auto max-h-full w-auto max-w-full object-contain shadow-[0_24px_60px_-34px_rgba(35,15,95,0.55)]"
                />
              ) : (
                <div className="relative z-[1] flex max-w-[24ch] flex-col items-center gap-3 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-qora-soft text-qora-strong">
                    <QrCode className="size-6" aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {error ??
                      "Add a link or message to generate your QR code."}
                  </p>
                </div>
              )}

              {plan && isBusy ? (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/55 p-5 backdrop-blur-md">
                  <div className="glass flex w-full max-w-[280px] flex-col gap-3 rounded-2xl p-4 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm font-semibold text-ink">
                      <Loader2
                        className="size-4 animate-spin text-qora"
                        aria-hidden="true"
                      />
                      {isRendering
                        ? "Rendering your code…"
                        : "Running ScanCheck…"}
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                      {isRendering
                        ? "Resolving modules, logo, and texture."
                        : "Full, 50%, 25%, and 1px blur."}
                    </p>
                    <div className="h-1.5 overflow-hidden rounded-full bg-qora-soft">
                      <div
                        className={cn(
                          "h-full rounded-full bg-[linear-gradient(90deg,#6d4aff,#9bd8ff)] transition-[width] duration-500",
                          isRendering ? "w-1/3" : "w-4/5",
                        )}
                      />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {plan ? (
              <ScanBadge result={scanResult} isChecking={isCheckingScan} />
            ) : null}

            <div className="grid gap-3 rounded-[1.5rem] border border-white/80 bg-white/55 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {isPaid ? (
                  <ToggleGroup
                    value={[String(paidExportSize)]}
                    onValueChange={(value) => {
                      const nextSize = Number(value[0]);
                      if (PAID_PNG_SIZES.some((size) => size === nextSize)) {
                        updateSettings({ size: nextSize });
                      }
                    }}
                    variant="outline"
                    spacing={0}
                    aria-label="Export size"
                    className="h-auto gap-1 rounded-full bg-qora-soft/60 p-1"
                  >
                    {PAID_PNG_SIZES.map((size) => (
                      <ToggleGroupItem
                        key={size}
                        value={String(size)}
                        className="h-7 rounded-full border-0 bg-transparent px-3 font-mono text-[11px] text-muted-foreground shadow-none data-[state=on]:bg-white data-[state=on]:text-ink data-[state=on]:shadow-[0_2px_10px_-2px_rgba(56,22,120,0.22)]"
                      >
                        {size} px
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                ) : (
                  <span className="inline-flex h-8 items-center rounded-full bg-qora-soft/60 px-3 font-mono text-[10px] font-medium text-qora-strong">
                    {getDefaultPngSize("free")} px proof
                  </span>
                )}
                <span className="text-[11px] text-muted-foreground">
                  {isPaid
                    ? "Clean files · no watermark"
                    : "Watermarked preview"}
                </span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setIsExportDialogOpen(true)}
                  disabled={!canPrimaryDownload}
                  className={qoraButtonClass({
                    size: "lg",
                    className: "w-full sm:flex-1",
                  })}
                >
                  {isExporting ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  {isExporting
                    ? "Preparing file…"
                    : isPaid
                      ? "Download files"
                      : "Download"}
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyShareLink()}
                  className={qoraButtonClass({
                    variant: "secondary",
                    size: "md",
                    className: "h-11 w-full sm:w-auto",
                  })}
                >
                  {copiedLink ? (
                    <Check className="size-4" aria-hidden="true" />
                  ) : (
                    <Link2 className="size-4" aria-hidden="true" />
                  )}
                  {copiedLink ? "Link copied" : "Copy link"}
                </button>
              </div>

              {isScanFailed && plan ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 px-3 py-2 text-[11px] text-red-900">
                  <span>
                    ScanCheck failed. Adjust this design before downloading.
                  </span>
                </div>
              ) : null}

              <div className="grid gap-1 text-[11px] leading-relaxed text-muted-foreground">
                <p className="font-mono tabular-nums">
                  {isPaid
                    ? exportPlan
                      ? `${exportPlan.width} × ${exportPlan.height} px · PNG / JPG / SVG / PDF`
                      : "Clean PNG / JPG / SVG / PDF"
                    : proofPlan
                      ? `${proofPlan.width} × ${proofPlan.height} px · watermarked PNG`
                      : `${getDefaultPngSize("free")} px watermarked proof`}
                </p>
                {downloadError ? (
                  <p role="alert" className="text-destructive">
                    {downloadError}
                  </p>
                ) : null}
                {shareError ? (
                  <p role="alert" className="text-destructive">
                    {shareError}
                  </p>
                ) : null}
                {!downloadError && !shareError ? (
                  <p>
                    {isPaid
                      ? "Selected size applies to PNG, SVG, and the 300 DPI PDF page. Test a printout before bulk printing."
                      : "Free proof is watermarked and not for production printing."}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
          </section>
        </div>
      </div>

      <ExportDialog
        open={isExportDialogOpen}
        onClose={closeExportDialog}
        licensePlan={licensePlan}
        isScanFailed={isScanFailed}
        checkoutEnabled={checkoutEnabled}
        hasLogo={Boolean(settings.logo)}
        hasProFeature={hasProFeature}
        defaultSize={settings.size}
        downloadError={downloadError}
        isDownloading={isDownloading}
        isBuildingKit={isBuildingKit}
        kitProgress={kitProgress}
        onDownload={(options) => void handleDownload(options)}
        onDownloadKit={() => void handleDownloadKit()}
      />
    </>
  );
}
