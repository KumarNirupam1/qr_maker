"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Check,
  ChevronDown,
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
import { qoraButtonClass } from "@/components/ui/qora-button";
import { PLAN_CATALOG, type LicensePlan } from "@/lib/entitlements";
import type { StudioExportFormat } from "@/lib/render/export";
import type { KitProgress } from "@/lib/render/kit-export";
import { cn } from "@/lib/utils";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  licensePlan: LicensePlan;
  isScanFailed: boolean;
  grain: number;
  checkoutEnabled: boolean;
  hasLogo: boolean;
  isBuildingKit: boolean;
  kitProgress: KitProgress | null;
  onDownload: (format: StudioExportFormat) => void;
  onDownloadKit: () => void;
}

export function ExportDialog({
  open,
  onClose,
  licensePlan,
  isScanFailed,
  grain,
  checkoutEnabled,
  hasLogo,
  isBuildingKit,
  kitProgress,
  onDownload,
  onDownloadKit,
}: ExportDialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isPaid = licensePlan !== "free";

  useEffect(() => {
    if (!open) {
      return;
    }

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
  }, [open, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  function chooseFormat(format: StudioExportFormat) {
    if (isBuildingKit) {
      return;
    }
    onClose();
    onDownload(format);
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
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-white/85 bg-white text-ink shadow-[0_40px_100px_-30px_rgba(35,15,95,0.65)]"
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
                  {isPaid ? "Export this design" : "Choose your download"}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {isPaid
                    ? `${PLAN_CATALOG[licensePlan].name} is active on this browser.`
                    : "Preview for free, or unlock clean production files once."}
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
                This preview failed ScanCheck. The selected export must pass its
                own check before it can download.
              </p>
            </div>
          ) : null}

          {isPaid ? (
            <div className="mt-6 grid gap-2.5">
              {licensePlan === "kit" ? (
                <div className="relative overflow-hidden rounded-[1.35rem] border border-qora/25 bg-[linear-gradient(145deg,#fbfaff,#f0ecff_52%,#e8f6ff)] p-4">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-14 -right-8 size-36 rounded-full bg-qora/15 blur-3xl"
                  />
                  <div className="relative">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Package className="size-4 text-qora" aria-hidden="true" />
                      Complete Kit collection
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Every frame, all formats, print sheets, examples, and
                      documentation in one ZIP. Generated in this browser.
                    </p>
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
                        ? "Building Kit ZIP…"
                        : "Download Kit collection (.zip)"}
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
                </div>
              ) : null}
              <DownloadRow
                icon={<ImageIcon className="size-4" aria-hidden="true" />}
                title="Clean PNG"
                description="1024 or 2048 px, no watermark"
                onClick={() => chooseFormat("png")}
              />
              <DownloadRow
                icon={<ImageIcon className="size-4" aria-hidden="true" />}
                title="High-quality JPG"
                description="Opaque image for web and document uploads"
                onClick={() => chooseFormat("jpg")}
              />
              <DownloadRow
                icon={<FileText className="size-4" aria-hidden="true" />}
                title="Vector SVG"
                description={
                  ["Editable vector modules", hasLogo && "embedded raster logo", grain > 0 && "paper grain omitted"].filter(Boolean).join(" · ")
                }
                onClick={() => chooseFormat("svg")}
              />
              <DownloadRow
                icon={<FileText className="size-4" aria-hidden="true" />}
                title="Print PDF"
                description="300 DPI single-code page with lossless artwork"
                onClick={() => chooseFormat("pdf")}
              />
              <p className="flex items-start gap-2 pt-2 text-[11px] leading-relaxed text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-3.5 shrink-0 text-qora"
                  aria-hidden="true"
                />
                Test a printed copy with your phone before a full print run.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-3">
              <div className="rounded-2xl border border-hairline bg-white/80 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      Free proof
                      <span className="rounded-full bg-qora-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-qora-strong">
                        $0
                      </span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Watermarked 800 px PNG to test the layout and scan it
                      yourself.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => chooseFormat("png")}
                    className={qoraButtonClass({
                      variant: "secondary",
                      size: "sm",
                      className: "shrink-0",
                    })}
                  >
                    Download
                  </button>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[1.5rem] border border-qora/25 bg-[linear-gradient(145deg,#fbfaff,#f0ecff_48%,#e8f6ff)] p-4 sm:p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full bg-qora/15 blur-3xl"
                />
                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 font-display text-xl leading-none font-semibold tracking-[-0.03em]">
                        Pro Pack
                        <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-medium text-white">
                          $12 once
                        </span>
                      </p>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        Clean files for print, packaging, and web.
                      </p>
                    </div>
                    <Lock
                      className="hidden size-4 shrink-0 text-qora sm:block"
                      aria-hidden="true"
                    />
                  </div>

                  <ul className="mt-4 grid gap-1.5 text-xs text-ink/85 sm:grid-cols-2">
                    {[
                      "Clean PNG and JPG up to 2048 px",
                      "Editable vector SVG",
                      "300 DPI print PDF",
                      "No watermark · commercial use",
                    ].map((feature) => (
                      <li key={feature} className="flex items-center gap-1.5">
                        <Check
                          className="size-3.5 shrink-0 text-qora"
                          aria-hidden="true"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4">
                    <CheckoutAction
                      plan="pro"
                      label="Unlock Pro — $12"
                      enabled={checkoutEnabled}
                    />
                  </div>

                  <p className="mt-3 text-[11px] text-muted-foreground">
                    One-time USD · Dodo converts at checkout
                  </p>
                </div>
              </div>

              <details className="group rounded-2xl border border-hairline bg-white/70 open:bg-white/85">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium marker:hidden [&::-webkit-details-marker]:hidden">
                  <span>
                    Need print sheets?{" "}
                    <span className="text-muted-foreground">
                      Print Kit · $29 once
                    </span>
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="grid gap-3 border-t border-hairline px-4 pt-3 pb-4">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Everything in Pro plus the complete 17-frame collection
                    ZIP, A4/Letter print sheets, examples, and docs.
                  </p>
                  <CheckoutAction
                    plan="kit"
                    label="Unlock Print Kit — $29"
                    enabled={checkoutEnabled}
                  />
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function DownloadRow({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3 rounded-2xl border border-hairline bg-white/80 p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-qora/35 hover:bg-white hover:shadow-[0_16px_36px_-24px_rgba(56,22,120,0.6)]",
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-qora-soft text-qora-strong">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
          {description}
        </span>
      </span>
      <Download
        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-qora"
        aria-hidden="true"
      />
    </button>
  );
}
