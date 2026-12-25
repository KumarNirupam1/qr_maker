"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Link2, Loader2, ShieldCheck } from "lucide-react";
import type { QRCode } from "qrcode";

import { CatMascot } from "@/components/brand/cat-mascot";
import {
  ExportDialog,
  type ExportDownloadOptions,
  type ExportScanFailure,
} from "@/components/studio/export-dialog";
import { FramePicker } from "@/components/studio/frame-picker";
import { LogoUploader } from "@/components/studio/logo-uploader";
import { PayloadForm } from "@/components/studio/payload-form";
import { ScanBadge } from "@/components/studio/scan-badge";
import { CreateStudioSteps } from "@/components/studio/create-studio-steps";
import {
  ColorControls,
  StyleControls,
} from "@/components/studio/style-controls";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { qoraButtonClass } from "@/components/ui/qora-button";
import {
  canExportFormat,
  canExportPngSize,
  getDefaultPngSize,
  isPaidPlan,
} from "@/lib/entitlements";
import {
  getTemplateIdFromSearch,
  resolveTemplateSettingsFromSearch,
} from "@/lib/catalog";
import { isCollectionFrameKind } from "@/lib/frame-kinds";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import {
  buildCheckedExportResult,
  downloadExport,
  ExportScanError,
  type CheckedExportResult,
  type ExportProgressStage,
  type StudioExportFormat,
} from "@/lib/render/export";
import { buildKitArchive, type KitProgress } from "@/lib/render/kit-export";
import { buildRenderPlan, type RenderPlan } from "@/lib/render/plan";
import { useStudioStore } from "@/lib/studio-store";
import { useLicensePlan } from "@/lib/use-license-plan";
import {
  parseSettingsFromSearch,
  serializeSettingsToSearch,
} from "@/lib/url-state";
import { cn } from "@/lib/utils";
import type { ScanResult, StyleSettings } from "@/types";

const DENSE_CONTENT_THRESHOLD = 300;
const PREVIEW_SIZE = 1024;

type QrState =
  | { qr: QRCode; error: null }
  | { qr: null; error: string | null };

interface CreateStudioProps {
  initialSettings?: StyleSettings;
  checkoutEnabled?: boolean;
  variant?: "classic" | "steps";
}

interface ExportProgress {
  stage: ExportProgressStage;
  format: StudioExportFormat;
}

function exportProgressMessage({
  stage,
  format,
}: ExportProgress): string {
  const label = format.toUpperCase();
  switch (stage) {
    case "preparing":
      return `Preparing ${label} export…`;
    case "rendering":
      return `Rendering ${label} export…`;
    case "scanning":
      return `Running ScanCheck on ${label}…`;
    case "finalizing":
      return `Finalizing ${label} file…`;
  }
}

function safeFilename(value: string): string {
  const cleaned = value
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .slice(0, 80);
  return cleaned || "Untitled 1";
}

function withTemplateParam(query: string, currentSearch: string): string {
  const params = new URLSearchParams(query);
  const templateId = getTemplateIdFromSearch(currentSearch);

  if (templateId) {
    params.set("template", templateId);
  }

  return params.toString();
}

export function CreateStudio({
  initialSettings,
  checkoutEnabled = false,
  variant = "classic",
}: CreateStudioProps = {}) {
  if (variant === "steps") {
    return <CreateStudioSteps initialSettings={initialSettings} checkoutEnabled={checkoutEnabled} />;
  }
  const studioRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useStudioStore((state) => state.settings);
  const licensePlan = useLicensePlan();
  const isPaid = isPaidPlan(licensePlan);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isBuildingKit, setIsBuildingKit] = useState(false);
  const [kitProgress, setKitProgress] = useState<KitProgress | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [downloadFailureState, setDownloadFailureState] = useState<
    (ExportScanFailure & { settings: StyleSettings }) | null
  >(null);
  const [exportScanResultState, setExportScanResultState] = useState<{
    settings: StyleSettings;
    result: ScanResult;
  } | null>(null);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(
    null,
  );
  const [shareError, setShareError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const hydratedUrlRef = useRef(false);
  const lastSyncedSettingsRef = useRef<StyleSettings | null>(null);
  const hydrationVersion = useStudioStore((state) => state.hydrationVersion);

  const closeExportDialog = useCallback(() => {
    setIsExportDialogOpen(false);
  }, []);

  const downloadFailure =
    downloadFailureState?.settings === settings ? downloadFailureState : null;
  const exportScanResult =
    exportScanResultState?.settings === settings
      ? exportScanResultState.result
      : null;

  const clearDownloadFeedback = useCallback(() => {
    setDownloadError(null);
    setDownloadFailureState(null);
    setExportScanResultState(null);
    setExportProgress(null);
  }, []);

  useEffect(() => {
    const state = useStudioStore.getState();

    if (!hydratedUrlRef.current) {
      hydratedUrlRef.current = true;
      const currentSearch = window.location.search;
      const templateSettings = initialSettings
        ? null
        : resolveTemplateSettingsFromSearch(currentSearch);
      const parsed = parseSettingsFromSearch(
        currentSearch,
        templateSettings ?? initialSettings ?? state.settings,
      );

      if (parsed.found || parsed.settings !== state.settings) {
        state.replaceSettings(parsed.settings);
      }
      lastSyncedSettingsRef.current = parsed.settings;

      const params = new URLSearchParams(currentSearch);
      if (params.has("text")) {
        params.delete("text");
        const query = params.toString();
        window.history.replaceState(
          window.history.state,
          "",
          `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
        );
      }
      return;
    }

    const current = useStudioStore.getState().settings;
    if (lastSyncedSettingsRef.current === current) {
      return;
    }

    lastSyncedSettingsRef.current = current;
    const query = withTemplateParam(
      serializeSettingsToSearch(current),
      window.location.search,
    );
    const nextUrl = query
      ? `${window.location.pathname}?${query}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  }, [settings, initialSettings]);

  useEffect(() => {
    const node = studioRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setShowMobileBar(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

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
    () => (qr ? buildRenderPlan(qr, { ...settings, size: PREVIEW_SIZE }) : null),
    [qr, settings],
  );
  const visiblePlan = useMemo(
    () =>
      qr
        ? buildRenderPlan(
            qr,
            { ...settings, size: PREVIEW_SIZE },
            { watermark: !isPaid },
          )
        : null,
    [isPaid, qr, settings],
  );
  const exportPlan = useMemo(
    () =>
      qr
        ? buildRenderPlan(qr, {
            ...settings,
            size: getDefaultPngSize(licensePlan),
          })
        : null,
    [licensePlan, qr, settings],
  );

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !visiblePlan) {
      setIsRendering(false);
      return;
    }

    let cancelled = false;
    setIsRendering(true);

    void drawRenderPlan(canvas, visiblePlan)
      .then(() => {
        if (!cancelled) {
          setIsRendering(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsRendering(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [visiblePlan]);

  const isExporting = isDownloading || isBuildingKit;
  const canPrimaryDownload = plan !== null && !isExporting && !isRendering;
  const exportProgressLabel = exportProgress
    ? exportProgressMessage(exportProgress)
    : null;
  const activeProgressLabel = isBuildingKit
    ? kitProgress
      ? `Checking and packing · ${kitProgress.completed}/${kitProgress.total} · ${kitProgress.label}`
      : "Preparing checked collection ZIP…"
    : isDownloading
      ? (exportProgressLabel ?? "Preparing checked download…")
      : null;

  const hasProFeature =
    settings.artisticStyle !== "none" ||
    isCollectionFrameKind(settings.frame.kind);

  function recordDownloadFailure(cause: unknown, fallback: string) {
    if (cause instanceof ExportScanError) {
      setDownloadFailureState({
        message: cause.message,
        scan: cause.scan,
        settings,
      });
      return;
    }
    setDownloadError(cause instanceof Error ? cause.message : fallback);
  }

  async function handleDownload({
    format,
    filename,
    size,
  }: ExportDownloadOptions) {
    if (
      !qr ||
      !exportPlan ||
      !canExportFormat(licensePlan, format) ||
      !canExportPngSize(licensePlan, size) ||
      (hasProFeature && licensePlan !== "pro")
    ) {
      return;
    }

    clearDownloadFeedback();
    setIsDownloading(true);
    const onProgress = (stage: ExportProgressStage) =>
      setExportProgress({ stage, format });

    try {
      let finalPlan: RenderPlan = buildRenderPlan(
        qr,
        { ...settings, size },
        { watermark: !isPaid },
      );
      let result: CheckedExportResult;
      try {
        result = await buildCheckedExportResult(
          finalPlan,
          settings,
          format,
          { onProgress },
        );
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
        result = await buildCheckedExportResult(
          finalPlan,
          settings,
          format,
          { onProgress },
        );
      }
      setExportScanResultState({ settings, result: result.scan });
      downloadExport(result.blob, `${safeFilename(filename)}.${format}`);
      setIsExportDialogOpen(false);
    } catch (cause) {
      recordDownloadFailure(cause, "Could not download the file.");
    } finally {
      setIsDownloading(false);
      setExportProgress(null);
    }
  }

  async function handleDownloadKit() {
    if (licensePlan !== "pro" || !qr) {
      return;
    }

    clearDownloadFeedback();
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
      recordDownloadFailure(cause, "Could not build the Pro collection ZIP.");
    } finally {
      setIsBuildingKit(false);
      setKitProgress(null);
    }
  }

  async function handleCopyShareLink() {
    setShareError(null);

    try {
      const query = withTemplateParam(
        serializeSettingsToSearch(settings),
        window.location.search,
      );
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
  const paidExportSize = exportPlan?.width ?? settings.size;
  const mobileStatus = isExporting
    ? isBuildingKit
      ? "Building collection ZIP…"
      : "Running ScanCheck…"
    : downloadFailure
      ? "ScanCheck failed — download stopped"
      : exportScanResult?.status === "passed"
        ? "ScanCheck passed"
        : "ScanCheck runs on download";
  const mobileDetail = isExporting
    ? (activeProgressLabel ?? "Preparing checked download…")
    : downloadFailure
      ? (downloadFailure.scan.notes[0] ?? downloadFailure.message)
      : exportScanResult?.status === "passed"
        ? isPaid
          ? "Clean download passed ScanCheck"
          : "Free proof passed ScanCheck"
        : "Every download is tested before saving";

  return (
    <>
      <div
        ref={studioRef}
        className="grid gap-4 pb-24 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-5 lg:pb-0 xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)] xl:gap-6"
      >
        <section
          aria-labelledby="studio-content-heading"
          className="order-1 rounded-xl border border-border bg-background p-4 sm:p-5 lg:col-start-1 lg:row-start-1"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2
                id="studio-content-heading"
                className="text-base font-semibold tracking-[-0.015em] text-foreground"
              >
                Content
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Choose what people see when they scan, then enter the details.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-border px-2.5 py-1 font-mono text-[10px] text-muted-foreground tabular-nums">
              {characterCount} chars
            </span>
          </div>

          <div className="grid gap-3">
            <PayloadForm
              key={hydrationVersion}
              onPayloadChange={clearDownloadFeedback}
            />
            {isDense && !error ? (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
                Longer content makes a denser code. Keep it short for the most
                reliable scans.
              </p>
            ) : null}
            {error ? (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-[11px] leading-relaxed text-destructive"
              >
                {error}
              </p>
            ) : null}
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                Error correction H
              </span>
              <span>Runs in your browser</span>
            </p>
          </div>
        </section>

        <section
          aria-labelledby="studio-preview-heading"
          className="order-2 min-w-0 rounded-xl border border-border bg-background p-4 sm:p-5 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                Live preview
              </p>
              <h2
                id="studio-preview-heading"
                className="mt-1 text-base font-semibold tracking-[-0.015em] text-foreground"
              >
                Your QR code
              </h2>
            </div>
            {plan ? (
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] text-muted-foreground">
                  ECC H
                </span>
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                  {plan.moduleCount}×{plan.moduleCount}
                </span>
              </div>
            ) : null}
          </div>

          <div className="grid gap-4">
            <div className="relative flex aspect-square max-h-[520px] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/30 p-4 sm:p-6">
              {plan ? (
                <canvas
                  ref={canvasRef}
                  width={PREVIEW_SIZE}
                  height={PREVIEW_SIZE}
                  role="img"
                  aria-label={`QR code preview for ${settings.text.trim()}`}
                  className="h-auto max-h-full w-auto max-w-full object-contain"
                />
              ) : (
                <div className="flex max-w-[26ch] flex-col items-center gap-2.5 text-center">
                  <CatMascot variant="neutral" className="size-16" />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {error ??
                      "Add a link or message to generate your QR code."}
                  </p>
                </div>
              )}

              {plan && isRendering ? (
                <div className="absolute inset-0 flex items-center justify-center bg-background/75">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    Rendering preview…
                  </span>
                </div>
              ) : null}
            </div>

            {plan ? (
              <ScanBadge
                result={downloadFailure?.scan ?? exportScanResult}
                isChecking={isExporting}
                checkingLabel={activeProgressLabel ?? undefined}
                showIdle
              />
            ) : null}

            {plan ? (
              <div className="grid gap-3 rounded-lg border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">
                    {isPaid ? "Clean files" : "Free proof"}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {isPaid
                      ? `${paidExportSize} × ${paidExportSize} px`
                      : `${exportPlan?.width ?? 1000} × ${exportPlan?.width ?? 1000} px`}
                  </span>
                </div>

                <div className="hidden gap-2 sm:flex lg:hidden">
                  <button
                    type="button"
                    onClick={() => setIsExportDialogOpen(true)}
                    disabled={!canPrimaryDownload}
                    className={qoraButtonClass({
                      size: "md",
                      className: "flex-1",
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
                    {isExporting ? "Preparing…" : "Download"}
                  </button>
                </div>

                <div className="hidden gap-2 lg:flex">
                  <button
                    type="button"
                    onClick={() => setIsExportDialogOpen(true)}
                    disabled={!canPrimaryDownload}
                    className={qoraButtonClass({
                      size: "md",
                      className: "flex-1",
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
                    {isExporting ? "Preparing…" : "Download"}
                  </button>
                </div>

                {!isExporting && !downloadFailure ? (
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    ScanCheck runs automatically on every download.
                  </p>
                ) : null}

                {downloadFailure ? (
                  <div
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-[11px] leading-relaxed text-red-900"
                  >
                    <p className="font-medium">
                      ScanCheck failed — download stopped.
                    </p>
                    {downloadFailure.scan.notes.length > 0 ? (
                      <ul className="mt-0.5 grid gap-0.5">
                        {downloadFailure.scan.notes.map((note) => (
                          <li key={note}>{note}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-0.5">{downloadFailure.message}</p>
                    )}
                  </div>
                ) : null}

                {downloadError ? (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-[11px] leading-relaxed text-red-900"
                  >
                    {downloadError}
                  </p>
                ) : null}

                {shareError ? (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-[11px] leading-relaxed text-red-900"
                  >
                    {shareError}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
                  <span>
                    {isPaid
                      ? licensePlan === "pro"
                        ? "PNG, JPG, SVG, 300 DPI PDF · no watermark"
                        : "PNG, JPG, SVG · no watermark"
                      : "Watermarked PNG · not for production printing"}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink()}
                    className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[11px] font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
                  >
                    {copiedLink ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Link2 className="size-3.5" aria-hidden="true" />
                    )}
                    {copiedLink ? "Style link copied" : "Copy style link"}
                  </button>
                </div>

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {isPaid
                    ? "Selected size applies at export. Test a printed copy before a full print run."
                    : "Free proof is watermarked. Clean QR removes the watermark and unlocks 2000 px and SVG."}
                </p>
              </div>
            ) : null}
          </div>
        </section>

        <section
          aria-label="Design controls"
          className="order-3 min-w-0 rounded-xl border border-border bg-background lg:col-start-1 lg:row-start-2"
        >
          <Accordion defaultValue={["style"]} multiple className="w-full">
            <AccordionItem value="style" className="border-border">
              <AccordionTrigger className="rounded-none px-4 py-3.5 text-sm font-medium text-foreground hover:no-underline focus-visible:ring-ring/30">
                Style
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-0">
                <StyleControls />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="colour" className="border-border">
              <AccordionTrigger className="rounded-none px-4 py-3.5 text-sm font-medium text-foreground hover:no-underline focus-visible:ring-ring/30">
                Colour
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-0">
                <ColorControls />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="logo" className="border-border">
              <AccordionTrigger className="rounded-none px-4 py-3.5 text-sm font-medium text-foreground hover:no-underline focus-visible:ring-ring/30">
                Logo
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-0">
                <LogoUploader />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="frame" className="border-b-0">
              <AccordionTrigger className="rounded-none px-4 py-3.5 text-sm font-medium text-foreground hover:no-underline focus-visible:ring-ring/30">
                Frame
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-5 pt-0">
                <FramePicker checkoutEnabled={checkoutEnabled} />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </div>

      {showMobileBar ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="mx-auto flex w-full max-w-[84rem] items-center gap-3">
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "truncate text-xs font-medium",
                  downloadFailure ? "text-destructive" : "text-foreground",
                )}
              >
                {mobileStatus}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {mobileDetail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsExportDialogOpen(true)}
              disabled={!canPrimaryDownload}
              className={qoraButtonClass({ size: "md", className: "shrink-0" })}
            >
              {isExporting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-4" aria-hidden="true" />
              )}
              {isExporting ? "Preparing…" : "Download"}
            </button>
          </div>
        </div>
      ) : null}

      <ExportDialog
        open={isExportDialogOpen}
        onClose={closeExportDialog}
        licensePlan={licensePlan}
        checkoutEnabled={checkoutEnabled}
        hasLogo={Boolean(settings.logo)}
        hasProFeature={hasProFeature}
        defaultSize={settings.size}
        downloadError={downloadError}
        scanFailure={downloadFailure}
        progressMessage={isDownloading ? activeProgressLabel : null}
        isDownloading={isDownloading}
        isBuildingKit={isBuildingKit}
        kitProgress={kitProgress}
        onDownload={(options) => void handleDownload(options)}
        onDownloadKit={() => void handleDownloadKit()}
      />
    </>
  );
}
