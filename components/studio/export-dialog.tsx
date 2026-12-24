"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  Sparkles,
  X,
} from "lucide-react";

import { CheckoutAction } from "@/components/pricing/checkout-action";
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

export interface ExportDownloadOptions {
  format: StudioExportFormat;
  filename: string;
  size: number;
}

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  licensePlan: LicensePlan;
  isScanFailed: boolean;
  checkoutEnabled: boolean;
  hasLogo: boolean;
  hasProFeature: boolean;
  defaultSize: number;
  downloadError: string | null;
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

export function ExportDialog(props: ExportDialogProps) {
  if (!props.open || typeof document === "undefined") {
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
  onClose,
  licensePlan,
  isScanFailed,
  checkoutEnabled,
  hasLogo,
  hasProFeature,
  defaultSize,
  downloadError,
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
  const closeButtonRef = useRef<HTMLButtonElement>(null);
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

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const effectiveSize =
    sizeChoice === "custom" ? Math.round(customSize) : sizeChoice;
  const sizeValid =
    Number.isFinite(effectiveSize) &&
    effectiveSize >= MIN_PNG_SIZE &&
    effectiveSize <= CUSTOM_PNG_MAX_SIZE;
  const formatAllowed = canExportFormat(licensePlan, format);
  const sizeAllowed = canExportPngSize(licensePlan, effectiveSize);
  const canDownload =
    !isScanFailed &&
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

    const targetPlan =
      hasProFeature && !isPro ? "pro" : "clean_qr";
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

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-[#160c34]/40 p-3 backdrop-blur-md sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-dialog-title"
        className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-white/85 bg-white text-ink shadow-[0_40px_100px_-30px_rgba(35,15,95,0.65)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_20%_0%,rgba(109,74,255,0.18),transparent_55%),radial-gradient(circle_at_85%_10%,rgba(155,216,255,0.3),transparent_55%)]"
        />

        <div className="relative p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-white shadow-[0_14px_30px_-16px_rgba(35,15,95,0.85)]">
                <Download className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="export-dialog-title"
                  className="font-display text-2xl leading-none font-semibold tracking-[-0.04em]"
                >
                  Download QR Code
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {isPro
                    ? "Pro is active on this browser — all formats and styles are unlocked."
                    : licensePlan === "clean_qr"
                      ? "Clean QR is active on this browser."
                      : "Preview for free, or remove the watermark for $4.99 once."}
                </p>
              </div>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close download options"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-white/70 text-muted-foreground transition-colors hover:bg-white hover:text-ink focus-visible:ring-3 focus-visible:ring-qora/25"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {isScanFailed ? (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/20 bg-red-50 px-3.5 py-3 text-xs leading-relaxed text-red-900">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                This design failed ScanCheck. Adjust it and run Check QR again
                before downloading.
              </p>
            </div>
          ) : null}

          <div className="mt-6 grid gap-5">
            <div className="grid gap-2">
              <label
                htmlFor="export-filename"
                className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
              >
                File name
              </label>
              <div className="flex items-center rounded-2xl border border-hairline bg-white/80 focus-within:border-qora focus-within:ring-3 focus-within:ring-qora/15">
                <input
                  id="export-filename"
                  value={filename}
                  onChange={(event) => setFilename(event.target.value)}
                  maxLength={80}
                  spellCheck={false}
                  className="h-11 min-w-0 flex-1 rounded-2xl bg-transparent px-3.5 text-sm text-ink outline-none"
                />
                <span className="shrink-0 pr-3.5 font-mono text-xs text-muted-foreground">
                  .{format}
                </span>
              </div>
            </div>

            <fieldset className="grid gap-2">
              <legend className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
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
                        "relative flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-semibold transition-all",
                        active
                          ? "border-qora bg-white text-ink shadow-[0_10px_24px_-18px_rgba(56,22,120,0.6)] ring-2 ring-qora/20"
                          : allowed
                            ? "border-hairline bg-white/65 text-ink hover:border-qora/35 hover:bg-white"
                            : "cursor-not-allowed border-hairline bg-white/40 text-muted-foreground/70",
                      )}
                    >
                      {allowed ? item.icon : <Lock className="size-4" aria-hidden="true" />}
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
              <legend className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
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
                        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-mono text-xs font-medium transition-all",
                        active
                          ? "border-qora bg-white text-ink shadow-[0_8px_20px_-14px_rgba(56,22,120,0.55)] ring-2 ring-qora/20"
                          : allowed
                            ? "border-hairline bg-white/65 text-ink hover:border-qora/35"
                            : "cursor-not-allowed border-hairline bg-white/40 text-muted-foreground/70",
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
                    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-mono text-xs font-medium transition-all",
                    sizeChoice === "custom"
                      ? "border-qora bg-white text-ink shadow-[0_8px_20px_-14px_rgba(56,22,120,0.55)] ring-2 ring-qora/20"
                      : entitlements.customPngSizes
                        ? "border-hairline bg-white/65 text-ink hover:border-qora/35"
                        : "cursor-not-allowed border-hairline bg-white/40 text-muted-foreground/70",
                  )}
                >
                  {!entitlements.customPngSizes ? (
                    <Lock className="size-3" aria-hidden="true" />
                  ) : null}
                  Custom
                </button>
              </div>
              {sizeChoice === "custom" ? (
                <div className="flex items-center gap-2 rounded-2xl border border-hairline bg-white/80 px-3 py-2">
                  <input
                    type="number"
                    min={MIN_PNG_SIZE}
                    max={CUSTOM_PNG_MAX_SIZE}
                    value={customSize}
                    onChange={(event) => setCustomSize(Number(event.target.value))}
                    className="h-8 w-24 rounded-lg border border-hairline bg-white px-2 font-mono text-xs outline-none focus-visible:border-qora"
                    aria-label="Custom image size in pixels"
                  />
                  <span className="text-xs text-muted-foreground">
                    px · {MIN_PNG_SIZE}–{CUSTOM_PNG_MAX_SIZE}
                  </span>
                </div>
              ) : null}
              {!sizeValid ? (
                <p role="alert" className="text-xs text-destructive">
                  Choose a size between {MIN_PNG_SIZE} and {CUSTOM_PNG_MAX_SIZE} px.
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
                value={[Math.min(entitlements.customPngSizes ? CUSTOM_PNG_MAX_SIZE : 1000, Math.max(MIN_PNG_SIZE, effectiveSize))]}
                onValueChange={(value) => {
                  const next = Array.isArray(value) ? value[0] : value;
                  const rounded = Math.round(next);
                  if (!entitlements.customPngSizes) {
                    const nearest = SIZE_PRESETS.filter((size) => size <= 1000).reduce(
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
                {effectiveSize}px {format.toUpperCase()} · {effectiveSize} × {effectiveSize} px
              </p>
            </fieldset>

            <div
              className={cn(
                "grid gap-3 rounded-[1.5rem] border p-4",
                hasProFeature && !isPro
                  ? "border-qora/30 bg-[linear-gradient(145deg,#fbfaff,#f0ecff_52%,#e8f6ff)]"
                  : "border-hairline bg-white/70",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                      hasWatermark
                        ? "bg-qora-soft text-qora-strong"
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
                    <p className="text-sm font-semibold text-ink">
                      {hasWatermark ? "Remove watermark" : "Watermark removed"}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {hasWatermark
                        ? "Clean QR is $4.99 once for this QR. Pro adds PDF, artistic styles, all frames, and collection ZIP."
                        : "Clean exports are watermark-free on this browser."}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Switch
                    checked={!hasWatermark}
                    disabled={!hasWatermark || isStartingCheckout}
                    onCheckedChange={(checked) => void handleWatermarkToggle(checked)}
                    aria-label={
                      hasWatermark
                        ? "Remove watermark for $4.99"
                        : "Watermark removed"
                    }
                  />
                  {hasWatermark ? (
                    <span className="font-mono text-[10px] font-semibold text-qora-strong">
                      $4.99 once
                    </span>
                  ) : null}
                </div>
              </div>

              {hasProFeature && !isPro ? (
                <div className="grid gap-2.5 border-t border-hairline pt-3">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-ink/85">
                    <Sparkles
                      className="mt-0.5 size-3.5 shrink-0 text-qora"
                      aria-hidden="true"
                    />
                    {licensePlan === "clean_qr"
                      ? "The selected artistic style or collection frame is included with Pro. Upgrade for the $7.01 difference."
                      : "The selected artistic style or collection frame is included with Pro. Slide the toggle or unlock Pro below."}
                  </p>
                  <CheckoutAction
                    plan={licensePlan === "clean_qr" ? "pro_upgrade" : "pro"}
                    label={
                      licensePlan === "clean_qr"
                        ? "Upgrade to Pro — $7.01"
                        : "Unlock Pro — $12"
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
              <div className="rounded-[1.5rem] border border-qora/25 bg-[linear-gradient(145deg,#fbfaff,#f0ecff_48%,#e8f6ff)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 font-display text-lg leading-none font-semibold tracking-[-0.03em]">
                      {licensePlan === "clean_qr" ? "Upgrade to Pro" : "Unlock Clean QR"}
                      <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-medium text-white">
                        {licensePlan === "clean_qr" ? "$7.01" : "$4.99 once"}
                      </span>
                    </p>
                    <ul className="mt-3 grid gap-1.5 text-xs text-ink/85 sm:grid-cols-2">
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
                            className="size-3.5 shrink-0 text-qora"
                            aria-hidden="true"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-4 max-w-xs">
                  {licensePlan === "clean_qr" ? (
                    <CheckoutAction
                      plan="pro_upgrade"
                      label="Upgrade to Pro — $7.01"
                      enabled={checkoutEnabled}
                    />
                  ) : (
                    <CheckoutAction
                      plan="clean_qr"
                      label="Remove watermark — $4.99"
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
              <div className="rounded-[1.5rem] border border-qora/25 bg-[linear-gradient(145deg,#fbfaff,#f0ecff_52%,#e8f6ff)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Package className="size-4 text-qora" aria-hidden="true" />
                      Pro collection ZIP
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Every frame, all formats, shape styles, print sheets,
                      examples, and docs in one browser-generated ZIP.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDownloadKit}
                  disabled={isBuildingKit}
                  className={qoraButtonClass({
                    size: "md",
                    className: "mt-3 w-full",
                  })}
                >
                  {isBuildingKit ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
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
                    {kitProgress.completed}/{kitProgress.total} · {kitProgress.label}
                  </p>
                ) : null}
              </div>
            ) : null}

            {downloadError ? (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-900"
              >
                {downloadError}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-3.5 shrink-0 text-qora"
                  aria-hidden="true"
                />
                Test a printed copy with your phone before a full print run.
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
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  {isDownloading ? "Preparing…" : "Download"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
