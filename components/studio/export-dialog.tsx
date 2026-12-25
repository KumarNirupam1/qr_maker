"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  Lock,
  Package,
  ShieldCheck,
  X,
} from "lucide-react";

import { CheckoutAction } from "@/components/pricing/checkout-action";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { startCheckout } from "@/lib/checkout-client";
import {
  CUSTOM_PNG_MAX_SIZE,
  MIN_PNG_SIZE,
  PLAN_CATALOG,
  PNG_EXPORT_PRESETS,
  canBuildKit,
  canExportFormat,
  canExportPngSize,
  isProPlan,
  type LicensePlan,
} from "@/lib/entitlements";
import type { StudioExportFormat } from "@/lib/render/export";
import type { KitProgress } from "@/lib/render/kit-export";
import { cn } from "@/lib/utils";
import type { ScanResult } from "@/types";

export interface ExportDownloadOptions {
  format: StudioExportFormat;
  filename: string;
  size: number;
}

export interface ExportScanFailure {
  message: string;
  scan: ScanResult;
}

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  licensePlan: LicensePlan;
  checkoutEnabled: boolean;
  hasLogo: boolean;
  hasProFeature: boolean;
  defaultSize: number;
  downloadError: string | null;
  scanFailure: ExportScanFailure | null;
  progressMessage: string | null;
  isDownloading: boolean;
  isBuildingKit: boolean;
  kitProgress: KitProgress | null;
  onDownload: (options: ExportDownloadOptions) => void;
  onDownloadKit: () => void;
}

const FORMATS: {
  id: StudioExportFormat;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "png",
    label: "PNG",
    description: "Lossless image for web, print, and sharing",
    icon: <ImageIcon className="size-4" aria-hidden="true" />,
  },
  {
    id: "jpg",
    label: "JPG",
    description: "Opaque image for document uploads",
    icon: <ImageIcon className="size-4" aria-hidden="true" />,
  },
  {
    id: "svg",
    label: "SVG",
    description: "Editable vector artwork",
    icon: <FileText className="size-4" aria-hidden="true" />,
  },
  {
    id: "pdf",
    label: "PDF",
    description: "300 DPI print-ready page",
    icon: <FileText className="size-4" aria-hidden="true" />,
  },
];

const SIZE_PRESETS = PNG_EXPORT_PRESETS;
const CLEAN_PRICE = formatUsd(PLAN_CATALOG.clean_qr.pricing.usd);
const PRO_PRICE = formatUsd(PLAN_CATALOG.pro.pricing.usd);
const UPGRADE_PRICE = formatUsd(
  PLAN_CATALOG.pro.pricing.usd - PLAN_CATALOG.clean_qr.pricing.usd,
);

function formatUsd(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export function ExportDialog(props: ExportDialogProps) {
  if (!props.open) {
    return null;
  }

  return (
    <ExportDialogContent
      key={`${props.licensePlan}-${props.defaultSize}`}
      {...props}
    />
  );
}

function ExportDialogContent({
  open,
  onClose,
  licensePlan,
  checkoutEnabled,
  hasLogo,
  hasProFeature,
  defaultSize,
  downloadError,
  scanFailure,
  progressMessage,
  isDownloading,
  isBuildingKit,
  kitProgress,
  onDownload,
  onDownloadKit,
}: ExportDialogProps) {
  const entitlements = PLAN_CATALOG[licensePlan];
  const isCleanOrPro = licensePlan !== "free";
  const isPro = isProPlan(licensePlan);
  const hasWatermark = entitlements.watermark;
  const needsProFeature = hasProFeature && !isPro;
  const preferredSize =
    SIZE_PRESETS.includes(defaultSize as (typeof SIZE_PRESETS)[number]) &&
    (isCleanOrPro || defaultSize <= 1000)
      ? defaultSize
      : 1000;
  const [filename, setFilename] = useState("Untitled 1");
  const [format, setFormat] = useState<StudioExportFormat>("png");
  const [sizeChoice, setSizeChoice] = useState<number | "custom">(preferredSize);
  const [customSize, setCustomSize] = useState(() =>
    Math.min(
      CUSTOM_PNG_MAX_SIZE,
      Math.max(MIN_PNG_SIZE, Math.round(defaultSize)),
    ),
  );
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);

  const effectiveSize =
    sizeChoice === "custom" ? Math.round(customSize) : sizeChoice;
  const sizeValid =
    Number.isFinite(effectiveSize) &&
    effectiveSize >= MIN_PNG_SIZE &&
    effectiveSize <= CUSTOM_PNG_MAX_SIZE;
  const formatAllowed = canExportFormat(licensePlan, format);
  const sizeAllowed = canExportPngSize(licensePlan, effectiveSize);
  const failedTests =
    scanFailure?.scan.tests.filter((test) => !test.ok) ?? [];
  const canDownload =
    !isDownloading &&
    !isBuildingKit &&
    !needsProFeature &&
    formatAllowed &&
    sizeValid &&
    sizeAllowed;

  function selectSize(next: number | "custom") {
    if (next === "custom") {
      if (!entitlements.customPngSizes) {
        return;
      }
      setSizeChoice("custom");
      return;
    }
    if (canExportPngSize(licensePlan, next)) {
      setSizeChoice(next);
    }
  }

  async function handleWatermarkToggle(checked: boolean) {
    if (!checked || !hasWatermark) {
      return;
    }

    if (!checkoutEnabled) {
      setCheckoutMessage("Checkout setup is pending. Please try again soon.");
      return;
    }

    const targetPlan = hasProFeature && !isPro ? "pro" : "clean_qr";
    setCheckoutMessage("");
    setIsStartingCheckout(true);
    try {
      const result = await startCheckout(targetPlan);
      if (!result.ok) {
        setCheckoutMessage(result.message);
      }
    } finally {
      setIsStartingCheckout(false);
    }
  }

  function handleDownloadClick() {
    if (!canDownload) {
      return;
    }
    onDownload({
      format,
      filename: filename.trim() || "Untitled 1",
      size: effectiveSize,
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onClose();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-2xl gap-0 overflow-y-auto rounded-xl border border-border bg-background p-0 text-foreground"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                <Download className="size-5" aria-hidden="true" />
              </span>
              <DialogHeader className="gap-1">
                <DialogTitle className="text-lg font-semibold tracking-[-0.015em]">
                  Download QR Code
                </DialogTitle>
                <DialogDescription className="text-xs leading-relaxed">
                  {isPro
                    ? "Pro is active on this browser — all formats and styles are unlocked."
                    : licensePlan === "clean_qr"
                      ? "Clean QR is active on this browser."
                      : `Preview for free, or remove the watermark for ${CLEAN_PRICE} once.`}
                </DialogDescription>
              </DialogHeader>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close download options"
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {scanFailure ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-900"
            >
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-semibold">
                  ScanCheck failed — download stopped.
                </p>
                {scanFailure.scan.notes.length > 0 ? (
                  <ul className="mt-1 grid gap-0.5">
                    {scanFailure.scan.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1">{scanFailure.message}</p>
                )}
                {failedTests.length > 0 ? (
                  <p className="mt-1 font-mono text-[10px]">
                    Failed: {failedTests.map((test) => test.name).join(", ")}
                  </p>
                ) : null}
                <p className="mt-1">
                  Adjust the design, then press Download to run ScanCheck again.
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-5 grid gap-5">
            <div className="grid gap-1.5">
              <label
                htmlFor="export-filename"
                className="text-xs font-medium text-foreground"
              >
                File name
              </label>
              <div className="flex items-center rounded-lg border border-input bg-background focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/15">
                <input
                  id="export-filename"
                  value={filename}
                  onChange={(event) => setFilename(event.target.value)}
                  maxLength={80}
                  spellCheck={false}
                  className="h-10 min-w-0 flex-1 rounded-lg bg-transparent px-3 text-sm text-foreground outline-none"
                />
                <span className="shrink-0 pr-3 font-mono text-xs text-muted-foreground">
                  .{format}
                </span>
              </div>
            </div>

            <fieldset className="grid gap-2">
              <legend className="text-xs font-medium text-foreground">
                Image format
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FORMATS.map((item) => {
                  const allowed = canExportFormat(licensePlan, item.id);
                  const active = format === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!allowed}
                      onClick={() => setFormat(item.id)}
                      aria-pressed={active}
                      title={
                        allowed
                          ? item.description
                          : item.id === "pdf"
                            ? "PDF is included with Pro"
                            : "Included with Clean QR or Pro"
                      }
                      className={cn(
                        "relative flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                        active
                          ? "border-qora bg-qora-soft text-qora-strong"
                          : allowed
                            ? "border-border bg-background text-foreground hover:bg-muted/60"
                            : "cursor-not-allowed border-border bg-muted/40 text-muted-foreground/60",
                      )}
                    >
                      {allowed ? (
                        item.icon
                      ) : (
                        <Lock className="size-4" aria-hidden="true" />
                      )}
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {format === "svg" && hasLogo
                  ? "SVG keeps vector modules and embeds your logo as raster artwork."
                  : format === "pdf"
                    ? "PDF is a single-code 300 DPI page with lossless artwork."
                    : format === "jpg"
                      ? "JPG is opaque and ideal for form and document uploads."
                      : "PNG is lossless and recommended for most uses."}
              </p>
            </fieldset>

            <fieldset className="grid gap-2.5">
              <legend className="text-xs font-medium text-foreground">
                Image size
              </legend>
              <div className="flex flex-wrap gap-2">
                {SIZE_PRESETS.map((preset) => {
                  const allowed = canExportPngSize(licensePlan, preset);
                  const active = sizeChoice === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      disabled={!allowed}
                      onClick={() => selectSize(preset)}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 font-mono text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                        active
                          ? "border-qora bg-qora-soft text-qora-strong"
                          : allowed
                            ? "border-border bg-background text-foreground hover:bg-muted/60"
                            : "cursor-not-allowed border-border bg-muted/40 text-muted-foreground/60",
                      )}
                    >
                      {!allowed ? (
                        <Lock className="size-3" aria-hidden="true" />
                      ) : null}
                      {preset}px
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={!entitlements.customPngSizes}
                  onClick={() => selectSize("custom")}
                  aria-pressed={sizeChoice === "custom"}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 font-mono text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                    sizeChoice === "custom"
                      ? "border-qora bg-qora-soft text-qora-strong"
                      : entitlements.customPngSizes
                        ? "border-border bg-background text-foreground hover:bg-muted/60"
                        : "cursor-not-allowed border-border bg-muted/40 text-muted-foreground/60",
                  )}
                >
                  {!entitlements.customPngSizes ? (
                    <Lock className="size-3" aria-hidden="true" />
                  ) : null}
                  Custom
                </button>
              </div>
              {sizeChoice === "custom" ? (
                <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
                  <input
                    type="number"
                    min={MIN_PNG_SIZE}
                    max={CUSTOM_PNG_MAX_SIZE}
                    value={customSize}
                    onChange={(event) =>
                      setCustomSize(Number(event.target.value))
                    }
                    className="h-8 w-24 rounded-md border border-input bg-background px-2 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15"
                    aria-label="Custom image size in pixels"
                  />
                  <span className="text-xs text-muted-foreground">
                    px · {MIN_PNG_SIZE}–{CUSTOM_PNG_MAX_SIZE}
                  </span>
                </div>
              ) : null}
              {!sizeValid ? (
                <p role="alert" className="text-xs text-destructive">
                  Choose a size between {MIN_PNG_SIZE} and {CUSTOM_PNG_MAX_SIZE}{" "}
                  px.
                </p>
              ) : !sizeAllowed && !entitlements.customPngSizes ? (
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Free downloads go up to 1000 px. Clean QR unlocks 2000 px and
                  custom sizes.
                </p>
              ) : null}
              <Slider
                min={MIN_PNG_SIZE}
                max={entitlements.customPngSizes ? CUSTOM_PNG_MAX_SIZE : 1000}
                step={4}
                value={[
                  Math.min(
                    entitlements.customPngSizes ? CUSTOM_PNG_MAX_SIZE : 1000,
                    Math.max(MIN_PNG_SIZE, effectiveSize),
                  ),
                ]}
                onValueChange={(value) => {
                  const next = Array.isArray(value) ? value[0] : value;
                  const rounded = Math.round(next);
                  if (!entitlements.customPngSizes) {
                    const nearest = SIZE_PRESETS.filter(
                      (size) => size <= 1000,
                    ).reduce(
                      (best, size) =>
                        Math.abs(size - rounded) < Math.abs(best - rounded)
                          ? size
                          : best,
                      1000,
                    );
                    setSizeChoice(nearest);
                    return;
                  }
                  setCustomSize(rounded);
                  setSizeChoice("custom");
                }}
                aria-label="Export image size"
              />
              <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {effectiveSize}px {format.toUpperCase()} · {effectiveSize} ×{" "}
                {effectiveSize} px
              </p>
            </fieldset>

            <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                      hasWatermark
                        ? "bg-muted text-muted-foreground"
                        : "bg-emerald-50 text-emerald-700",
                    )}
                  >
                    {hasWatermark ? (
                      <Lock className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Check className="size-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {hasWatermark ? "Remove watermark" : "Watermark removed"}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {hasWatermark
                        ? `Clean QR is ${CLEAN_PRICE} once for this QR. Pro adds PDF, artistic styles, all frames, and collection ZIP.`
                        : "Clean exports are watermark-free on this browser."}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Switch
                    checked={!hasWatermark}
                    disabled={!hasWatermark || isStartingCheckout}
                    onCheckedChange={(checked) =>
                      void handleWatermarkToggle(checked)
                    }
                    aria-label={
                      hasWatermark
                        ? `Remove watermark for ${CLEAN_PRICE}`
                        : "Watermark removed"
                    }
                  />
                  {hasWatermark ? (
                    <span className="font-mono text-[10px] font-medium text-muted-foreground">
                      {CLEAN_PRICE} once
                    </span>
                  ) : null}
                </div>
              </div>

              {hasProFeature && !isPro ? (
                <div className="grid gap-2.5 border-t border-border pt-3">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {licensePlan === "clean_qr"
                      ? `The selected artistic style or collection frame is included with Pro. Upgrade for the ${UPGRADE_PRICE} difference.`
                      : "The selected artistic style or collection frame is included with Pro. Slide the toggle or unlock Pro below."}
                  </p>
                  <CheckoutAction
                    plan={licensePlan === "clean_qr" ? "pro_upgrade" : "pro"}
                    label={
                      licensePlan === "clean_qr"
                        ? `Upgrade to Pro — ${UPGRADE_PRICE}`
                        : `Unlock Pro — ${PRO_PRICE}`
                    }
                    enabled={checkoutEnabled}
                  />
                </div>
              ) : null}

              {checkoutMessage ? (
                <p role="status" className="text-xs text-destructive">
                  {checkoutMessage}
                </p>
              ) : null}
            </div>

            {!isPro ? (
              <div className="rounded-lg border border-border p-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {licensePlan === "clean_qr"
                      ? `Upgrade to Pro — ${UPGRADE_PRICE}`
                      : `Unlock Clean QR — ${CLEAN_PRICE} once`}
                  </p>
                  <ul className="mt-3 grid gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
                    {(licensePlan === "clean_qr"
                      ? [
                          "300 DPI print PDF",
                          "Artistic styles",
                          "All frames + clean downloads",
                          "Print sheets and collection ZIP",
                        ]
                      : [
                          "Clean PNG, JPG, and SVG",
                          "Up to 2000 px + custom sizes",
                          "No watermark · commercial use",
                          "Standard shape styles",
                        ]
                    ).map((feature) => (
                      <li key={feature} className="flex items-center gap-1.5">
                        <Check
                          className="size-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 max-w-xs">
                  {licensePlan === "clean_qr" ? (
                    <CheckoutAction
                      plan="pro_upgrade"
                      label={`Upgrade to Pro — ${UPGRADE_PRICE}`}
                      enabled={checkoutEnabled}
                    />
                  ) : (
                    <CheckoutAction
                      plan="clean_qr"
                      label={`Remove watermark — ${CLEAN_PRICE}`}
                      enabled={checkoutEnabled}
                    />
                  )}
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  One-time USD · Dodo converts at checkout
                </p>
              </div>
            ) : null}

            {canBuildKit(licensePlan) ? (
              <div className="rounded-lg border border-border p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Package className="size-4" aria-hidden="true" />
                  Pro collection ZIP
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Every frame, all formats, shape styles, print sheets,
                  examples, and docs in one browser-generated ZIP.
                </p>
                <button
                  type="button"
                  onClick={onDownloadKit}
                  disabled={isBuildingKit}
                  className={qoraButtonClass({
                    variant: "secondary",
                    size: "md",
                    className: "mt-3 w-full",
                  })}
                >
                  {isBuildingKit ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Package className="size-4" aria-hidden="true" />
                  )}
                  {isBuildingKit
                    ? "Building collection ZIP…"
                    : "Download collection ZIP"}
                </button>
                {kitProgress ? (
                  <p
                    role="status"
                    className="mt-2 text-center font-mono text-[10px] text-muted-foreground tabular-nums"
                  >
                    {kitProgress.completed}/{kitProgress.total} ·{" "}
                    {kitProgress.label}
                  </p>
                ) : null}
              </div>
            ) : null}

            {progressMessage ? (
              <p
                role="status"
                className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs leading-relaxed text-muted-foreground"
              >
                <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden="true" />
                {progressMessage}
              </p>
            ) : null}

            {downloadError ? (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-900"
              >
                {downloadError}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                ScanCheck runs automatically before saving. Test a printed copy
                with your phone.
              </p>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className={qoraButtonClass({
                    variant: "secondary",
                    size: "md",
                  })}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDownloadClick}
                  disabled={!canDownload}
                  className={qoraButtonClass({
                    size: "md",
                    className: "min-w-32",
                  })}
                >
                  {isDownloading ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  {isDownloading ? "Preparing…" : "Download"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
