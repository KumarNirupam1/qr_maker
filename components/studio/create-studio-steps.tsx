"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlignLeft,
  Check,
  Download,
  LayoutGrid,
  Link2,
  Loader2,
  Sliders,
  UserRound,
  Wifi,
} from "lucide-react";

import { CatMascot } from "@/components/brand/cat-mascot";
import { ColorControls } from "@/components/studio/color-control";
import {
  ExportDialog,
  type ExportDownloadOptions,
  type ExportScanFailure,
} from "@/components/studio/export-dialog";
import { FramePicker } from "@/components/studio/frame-picker";
import { LogoUploader } from "@/components/studio/logo-uploader";
import { PayloadForm } from "@/components/studio/payload-form";
import { ScanBadge } from "@/components/studio/scan-badge";
import { StyleControls } from "@/components/studio/style-controls";
import { qoraButtonClass } from "@/components/ui/qora-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATALOG_TEMPLATES,
  PAYLOAD_LABELS,
  applyTemplateSettings,
  getTemplateIdFromSearch,
  resolveTemplateSettings,
  resolveTemplateSettingsFromSearch,
  type CatalogTemplate,
} from "@/lib/catalog";
import {
  PLAN_CATALOG,
  canExportFormat,
  canExportPngSize,
  getDefaultPngSize,
  isPaidPlan,
  isProPlan,
} from "@/lib/entitlements";
import { getFrameKindLabel, isCollectionFrameKind } from "@/lib/frame-kinds";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import {
  ExportScanError,
  buildCheckedExportResult,
  downloadExport,
  type CheckedExportResult,
  type ExportProgressStage,
  type StudioExportFormat,
} from "@/lib/render/export";
import { buildKitArchive, type KitProgress } from "@/lib/render/kit-export";
import { buildRenderPlan, type RenderPlan } from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import { useStudioStore } from "@/lib/studio-store";
import { useLicensePlan } from "@/lib/use-license-plan";
import {
  parseSettingsFromSearch,
  serializeSettingsToSearch,
} from "@/lib/url-state";
import { cn } from "@/lib/utils";
import type { PayloadType, ScanResult, StyleSettings } from "@/types";

const PREVIEW_SIZE = 1024;
const THUMBNAIL_SIZE = 180;
const DENSE_CONTENT_THRESHOLD = 300;

type Step = "content" | "template" | "customize" | "download";

const STEPS: { id: Step; label: string; icon: React.ReactNode }[] = [
  { id: "content", label: "Content", icon: <Link2 className="size-3.5" aria-hidden="true" /> },
  { id: "template", label: "Template", icon: <LayoutGrid className="size-3.5" aria-hidden="true" /> },
  { id: "customize", label: "Customize", icon: <Sliders className="size-3.5" aria-hidden="true" /> },
  { id: "download", label: "Download", icon: <Download className="size-3.5" aria-hidden="true" /> },
];

const PAYLOAD_PRIMARY: {
  value: "url" | "text" | "wifi" | "vcard";
  label: string;
  icon: React.ReactNode;
}[] = [
  { value: "url", label: "Link", icon: <Link2 className="size-3.5" aria-hidden="true" /> },
  { value: "text", label: "Text", icon: <AlignLeft className="size-3.5" aria-hidden="true" /> },
  { value: "wifi", label: "Wi-Fi", icon: <Wifi className="size-3.5" aria-hidden="true" /> },
  { value: "vcard", label: "Contact", icon: <UserRound className="size-3.5" aria-hidden="true" /> },
];

const PAYLOAD_MORE: { value: PayloadType; label: string }[] = [
  { value: "upi", label: "UPI" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "pdf", label: "PDF link" },
  { value: "file", label: "File link" },
  { value: "multi-url", label: "Multi-URL" },
  { value: "socials", label: "Socials" },
  { value: "app", label: "App" },
];

const MORE_TYPE_SET = new Set<PayloadType>(PAYLOAD_MORE.map((item) => item.value));

interface ExportProgress {
  stage: ExportProgressStage;
  format: StudioExportFormat;
}

function exportProgressMessage({ stage, format }: ExportProgress): string {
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

function PayloadStep({
  onPayloadChange,
  isDense,
  error,
}: {
  onPayloadChange: () => void;
  isDense: boolean;
  error: string | null;
}) {
  const settings = useStudioStore((state) => state.settings);
  const setPayload = useStudioStore((state) => state.setPayload);
  const hydrationVersion = useStudioStore((state) => state.hydrationVersion);
  const isMoreActive = MORE_TYPE_SET.has(settings.payloadType);

  function chooseType(nextType: PayloadType) {
    setPayload(nextType, settings.text);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {PAYLOAD_PRIMARY.map((type) => {
          const active = settings.payloadType === type.value;
          return (
            <button
              key={type.value}
              type="button"
              onClick={() => chooseType(type.value)}
              aria-pressed={active}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                active
                  ? "border-qora bg-qora-soft text-qora-strong"
                  : "border-border bg-background text-foreground hover:bg-muted/60",
              )}
            >
              {type.icon}
              {type.label}
            </button>
          );
        })}

        <Select
          value={isMoreActive ? settings.payloadType : ""}
          onValueChange={(value) => {
            if (value) {
              chooseType(value as PayloadType);
            }
          }}
        >
          <SelectTrigger
            aria-label="More content types"
            className={cn(
              "h-9 w-auto min-w-[110px] rounded-lg px-3 text-xs font-medium",
              isMoreActive
                ? "border-qora bg-qora-soft text-qora-strong"
                : "border-border bg-background text-foreground",
            )}
          >
            <SelectValue placeholder="More" />
          </SelectTrigger>
          <SelectContent>
            {PAYLOAD_MORE.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <PayloadForm
        key={hydrationVersion}
        payloadType={settings.payloadType}
        hideTabs
        onPayloadChange={onPayloadChange}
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
    </div>
  );
}

function TemplateStep() {
  const settings = useStudioStore((state) => state.settings);
  const replaceSettings = useStudioStore((state) => state.replaceSettings);
  const licensePlan = useLicensePlan();
  const isPro = isProPlan(licensePlan);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  );

  const thumbnails = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const template of CATALOG_TEMPLATES) {
      try {
        const qr = createQrCode(template.text);
        const resolved = resolveTemplateSettings(template);
        const plan = buildRenderPlan(
          qr,
          { ...resolved, size: THUMBNAIL_SIZE },
          { watermark: false },
        );
        map.set(
          template.id,
          `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildSvgMarkup(plan))}`,
        );
      } catch {
        map.set(template.id, null);
      }
    }
    return map;
  }, []);

  function handleSelect(template: CatalogTemplate) {
    replaceSettings(applyTemplateSettings(settings, template));
    setSelectedTemplateId(template.id);
  }

  return (
    <div className="grid gap-3">
      <p className="text-xs leading-relaxed text-muted-foreground">
        Choose a built-in template. Your current content and content type are
        kept.
      </p>

      <div
        role="group"
        aria-label="Built-in templates"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {CATALOG_TEMPLATES.map((template) => {
          const selected = selectedTemplateId === template.id;
          const src = thumbnails.get(template.id) ?? null;
          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={selected}
              onClick={() => handleSelect(template)}
              className={cn(
                "flex h-full min-w-0 flex-col gap-2 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                selected
                  ? "border-qora bg-qora-soft ring-1 ring-qora"
                  : "border-border bg-background hover:border-foreground/25",
              )}
            >
              {src ? (
                <span className="block aspect-square w-full overflow-hidden rounded-md border border-border bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none block h-full w-full object-contain"
                  />
                </span>
              ) : null}

              <span className="block min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {template.name}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-muted-foreground">
                  {template.description}
                </span>
              </span>

              <span className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span
                  className={cn(
                    "inline-flex items-center rounded-md border px-1.5 py-0.5 font-medium",
                    template.priority
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-border bg-muted/50 text-muted-foreground",
                  )}
                >
                  {template.badge}
                </span>
                <span className="font-mono text-muted-foreground">
                  {getFrameKindLabel(template.frame.kind)}
                </span>
                <span className="font-mono text-muted-foreground">
                  {PAYLOAD_LABELS[template.payloadType]}
                </span>
                {!isPro && isCollectionFrameKind(template.frame.kind) ? (
                  <span className="font-mono text-muted-foreground">Pro</span>
                ) : null}
              </span>

              <span
                className={cn(
                  "mt-1 inline-flex h-8 w-full items-center justify-center rounded-md border text-xs font-medium",
                  selected
                    ? "border-qora/30 bg-background text-qora-strong"
                    : "border-border bg-background text-foreground",
                )}
              >
                {selected ? "Selected" : "Use template"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CustomizeStep({ checkoutEnabled }: { checkoutEnabled: boolean }) {
  return (
    <div className="grid gap-4">
      <section className="rounded-lg border border-border p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Style</h3>
        <StyleControls />
      </section>
      <section className="rounded-lg border border-border p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Colour</h3>
        <ColorControls />
      </section>
      <section className="rounded-lg border border-border p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Logo</h3>
        <LogoUploader />
      </section>
      <section className="rounded-lg border border-border p-4">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Frame</h3>
        <FramePicker checkoutEnabled={checkoutEnabled} />
      </section>
    </div>
  );
}

function DownloadStep({
  hasQr,
  canOpenDownload,
  isExporting,
  hasProFeature,
  exportWidth,
  onOpenDownload,
  downloadFailure,
  downloadError,
}: {
  hasQr: boolean;
  canOpenDownload: boolean;
  isExporting: boolean;
  hasProFeature: boolean;
  exportWidth: number;
  onOpenDownload: () => void;
  downloadFailure: ExportScanFailure | null;
  downloadError: string | null;
}) {
  const settings = useStudioStore((state) => state.settings);
  const licensePlan = useLicensePlan();
  const entitlements = PLAN_CATALOG[licensePlan];
  const isPro = isProPlan(licensePlan);

  if (!hasQr) {
    return (
      <div className="rounded-lg border border-border bg-background p-4 text-center">
        <p className="text-sm font-medium text-foreground">
          Add content in the Content step to download your QR code.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <section className="rounded-lg border border-border p-4">
        <h3 className="text-sm font-semibold text-foreground">
          Export summary
        </h3>
        <dl className="mt-3 grid gap-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Content</dt>
            <dd className="font-medium text-foreground">
              {PAYLOAD_LABELS[settings.payloadType]}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Frame</dt>
            <dd className="font-medium text-foreground">
              {getFrameKindLabel(settings.frame.kind)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Default export size</dt>
            <dd className="font-mono text-foreground tabular-nums">
              {exportWidth} × {exportWidth} px
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Watermark</dt>
            <dd className="font-medium text-foreground">
              {entitlements.watermark ? "Included (free proof)" : "None"}
            </dd>
          </div>
        </dl>
        {hasProFeature && !isPro ? (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
            The selected artistic style or collection frame requires Pro to
            download clean files.
          </p>
        ) : null}
      </section>

      {downloadFailure ? (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-900"
        >
          <p className="font-medium">ScanCheck failed — download stopped.</p>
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
          className="rounded-lg bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-900"
        >
          {downloadError}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onOpenDownload}
        disabled={!canOpenDownload}
        className={qoraButtonClass({ size: "md", className: "w-full" })}
      >
        {isExporting ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-4" aria-hidden="true" />
        )}
        {isExporting ? "Preparing…" : "Download"}
      </button>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        ScanCheck runs automatically on every download before the file is saved.
      </p>
    </div>
  );
}

export function CreateStudioSteps({
  initialSettings,
  checkoutEnabled = false,
}: {
  initialSettings?: StyleSettings;
  checkoutEnabled?: boolean;
}) {
  const studioRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hydratedUrlRef = useRef(false);
  const lastSyncedSettingsRef = useRef<StyleSettings | null>(null);

  const settings = useStudioStore((state) => state.settings);
  const licensePlan = useLicensePlan();
  const isPaid = isPaidPlan(licensePlan);

  const [step, setStep] = useState<Step>("content");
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
  const [isRendering, setIsRendering] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const downloadFailure =
    downloadFailureState?.settings === settings ? downloadFailureState : null;
  const exportScanResult =
    exportScanResultState?.settings === settings
      ? exportScanResultState.result
      : null;

  const closeExportDialog = useCallback(() => {
    setIsExportDialogOpen(false);
  }, []);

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

  const { qr, error } = useMemo(() => {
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
        result = await buildCheckedExportResult(finalPlan, settings, format, {
          onProgress,
        });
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
        result = await buildCheckedExportResult(finalPlan, settings, format, {
          onProgress,
        });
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
        cause instanceof Error ? cause.message : "Could not copy the share link.",
      );
    }
  }

  const characterCount = settings.text.trim().length;
  const isDense = characterCount > DENSE_CONTENT_THRESHOLD;
  const paidExportSize = exportPlan?.width ?? settings.size;

  return (
    <>
      <div
        ref={studioRef}
        className="grid gap-4 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start lg:gap-5 xl:gap-6"
      >
        <section
          aria-labelledby="create-steps-heading"
          className="order-2 min-w-0 rounded-xl border border-border bg-background p-4 sm:p-5 lg:order-1"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2
                id="create-steps-heading"
                className="text-base font-semibold tracking-[-0.015em] text-foreground"
              >
                Create your QR code
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Follow the four steps. Switching steps keeps your input.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-border px-2.5 py-1 font-mono text-[10px] text-muted-foreground tabular-nums">
              {characterCount} chars
            </span>
          </div>

          <nav
            aria-label="Studio steps"
            className="mb-5 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
          >
            {STEPS.map((item, index) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                    active
                      ? "border-qora bg-qora-soft text-qora-strong"
                      : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <span className="font-mono text-[10px] opacity-70">
                    {index + 1}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className={step === "content" ? undefined : "hidden"}>
            <PayloadStep
              onPayloadChange={clearDownloadFeedback}
              isDense={isDense}
              error={error}
            />
          </div>
          <div className={step === "template" ? undefined : "hidden"}>
            <TemplateStep />
          </div>
          <div className={step === "customize" ? undefined : "hidden"}>
            <CustomizeStep checkoutEnabled={checkoutEnabled} />
          </div>
          <div className={step === "download" ? undefined : "hidden"}>
            <DownloadStep
              hasQr={plan !== null}
              canOpenDownload={canPrimaryDownload}
              isExporting={isExporting}
              hasProFeature={hasProFeature}
              exportWidth={isPaid ? paidExportSize : (exportPlan?.width ?? 1000)}
              onOpenDownload={() => setIsExportDialogOpen(true)}
              downloadFailure={downloadFailure}
              downloadError={downloadError}
            />
          </div>
        </section>

        <section
          aria-labelledby="studio-preview-heading"
          className="order-1 min-w-0 rounded-xl border border-border bg-background p-4 sm:p-5 lg:sticky lg:top-20 lg:order-2"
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

              {plan && (isRendering || isExporting) ? (
                <div className="absolute inset-0 flex items-center justify-center bg-background/75">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    {isExporting
                      ? (activeProgressLabel ?? "Running ScanCheck…")
                      : "Rendering preview…"}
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
      </div>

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
