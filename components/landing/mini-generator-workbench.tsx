"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Link2,
  Loader2,
  QrCode,
  ScanLine,
  ShieldCheck,
} from "lucide-react";

import { ScanBadge } from "@/components/studio/scan-badge";
import { QRStyleSwatch } from "@/components/studio/style-controls";
import { Input } from "@/components/ui/input";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { normalizeUrl } from "@/lib/payload";
import {
  DEFAULT_SETTINGS,
  getQRStyle,
  getStylePatch,
  QR_STYLES,
  type QRStyleId,
} from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";
import { runScanCheckAsync } from "@/lib/scan-client";
import { cn } from "@/lib/utils";
import { serializeSettingsToSearch } from "@/lib/url-state";
import type { ScanResult, StyleSettings } from "@/types";

const PREVIEW_SIZE = 512;
const MINI_STYLES = QR_STYLES.filter((style) =>
  ["classic", "rounded", "circles"].includes(style.id),
);

export function MiniGeneratorWorkbench() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanRunIdRef = useRef(0);
  const [urlInput, setUrlInput] = useState("https://example.com");
  const [styleId, setStyleId] = useState<QRStyleId>("classic");
  const [scanState, setScanState] = useState<{
    key: string;
    result: ScanResult | null;
    error: string | null;
    checking: boolean;
  } | null>(null);
  const [drawError, setDrawError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [readyKey, setReadyKey] = useState<string | null>(null);

  const activeStyle = getQRStyle(styleId);
  const normalizedUrl = useMemo(() => normalizeUrl(urlInput), [urlInput]);

  const settings = useMemo<StyleSettings | null>(() => {
    if (!normalizedUrl.ok) {
      return null;
    }

    return {
      ...DEFAULT_SETTINGS,
      ...getStylePatch(styleId),
      payloadType: "url",
      text: normalizedUrl.value,
      size: PREVIEW_SIZE,
      frame: { kind: "none" },
    };
  }, [normalizedUrl, styleId]);

  const preview = useMemo(() => {
    if (!settings) {
      return { plan: null, error: null };
    }

    try {
      return {
        plan: buildRenderPlan(createQrCode(settings.text), settings),
        error: null,
      };
    } catch {
      return {
        plan: null,
        error: "This link could not be encoded. Try a shorter URL.",
      };
    }
  }, [settings]);
  const { plan, error: previewError } = preview;

  const previewKey = settings ? `${styleId}:${settings.text}` : "invalid";
  const activeScan = scanState?.key === previewKey ? scanState : null;
  const scanResult = activeScan?.result ?? null;
  const isCheckingScan = activeScan?.checking ?? false;
  const previewReady = readyKey === previewKey;
  const scanError =
    activeScan?.error ??
    (drawError?.key === previewKey ? drawError.message : null);

  useEffect(() => {
    scanRunIdRef.current += 1;

    const canvas = canvasRef.current;
    if (!canvas || !plan || !settings) {
      return;
    }

    let cancelled = false;

    void drawRenderPlan(canvas, plan)
      .then(() => {
        if (!cancelled) {
          setReadyKey(previewKey);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDrawError({
            key: previewKey,
            message:
              "The QR preview could not be drawn. Try another style or URL.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [plan, settings, previewKey]);

  const handleCheckScan = () => {
    const canvas = canvasRef.current;
    if (!canvas || !settings) {
      return;
    }

    const key = previewKey;
    const runId = ++scanRunIdRef.current;
    setScanState({ key, result: null, error: null, checking: true });

    void runScanCheckAsync(canvas, settings)
      .then((result) => {
        if (scanRunIdRef.current !== runId) {
          return;
        }
        setScanState({ key, result, error: null, checking: false });
      })
      .catch(() => {
        if (scanRunIdRef.current === runId) {
          setScanState({
            key,
            result: null,
            error: "ScanCheck could not complete. Try another style or URL.",
            checking: false,
          });
        }
      });
  };

  const studioHref = settings
    ? `/create?${serializeSettingsToSearch({ ...settings, size: 1024 })}`
    : "/create";
  const urlError = normalizedUrl.ok ? null : normalizedUrl.error;
  const previewMessage =
    previewError ?? "Enter a valid link to see it become a QR code.";

  return (
    <div className="glass grid gap-3 rounded-[2.1rem] p-3 sm:gap-4 sm:p-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <div className="flex flex-col justify-between rounded-[1.6rem] border border-white/85 bg-white/68 p-5 sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-qora-soft px-3 py-1 font-mono text-[10px] font-medium tracking-[0.14em] text-qora-strong uppercase">
            <ScanLine className="size-3" aria-hidden="true" />
            Try it live
          </span>
          <h3 className="mt-4 font-display text-2xl leading-[1.06] font-semibold tracking-[-0.04em] text-ink sm:text-3xl">
            Paste a link. See it become a QR.
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Pick a shape, then click Check QR to test the scan before opening
            the full studio.
          </p>

          <label
            htmlFor="landing-url"
            className="mt-7 block text-xs font-semibold tracking-[0.01em] text-ink"
          >
            Destination URL
          </label>
          <div className="relative mt-2">
            <Link2
              className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-qora"
              aria-hidden="true"
            />
            <Input
              id="landing-url"
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
              placeholder="your-site.com"
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              maxLength={300}
              aria-invalid={urlError ? true : undefined}
              aria-describedby="landing-url-help"
              className="h-12 rounded-full border-qora/12 bg-white/90 pr-4 pl-10 text-base shadow-[inset_0_1px_2px_rgba(54,34,143,0.05)] focus-visible:border-qora/40 focus-visible:ring-qora/20"
            />
          </div>
          {urlError ? (
            <p
              id="landing-url-help"
              role="alert"
              className="mt-2 text-xs leading-relaxed text-destructive"
            >
              {urlError}
            </p>
          ) : (
            <p
              id="landing-url-help"
              className="mt-2 text-xs leading-relaxed text-muted-foreground"
            >
              HTTPS is added automatically. Short links scan best.
            </p>
          )}

          <fieldset className="mt-6">
            <legend className="text-xs font-semibold tracking-[0.01em] text-ink">
              Pick a shape
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {MINI_STYLES.map((style) => {
                const selected = style.id === activeStyle.id;

                return (
                  <button
                    key={style.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setStyleId(style.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-qora/40",
                      selected
                        ? "border-qora bg-qora text-white shadow-[0_12px_26px_-14px_rgba(86,53,232,0.8)]"
                        : "border-hairline bg-white/80 text-ink hover:border-qora/25 hover:bg-white",
                    )}
                  >
                    <span className="[&>svg]:size-6">
                      <QRStyleSwatch styleId={style.id} />
                    </span>
                    {style.name}
                    {selected ? (
                      <Check
                        className="size-3"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-qora/10 bg-qora-soft/55 p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-qora-strong shadow-sm">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              <span className="font-semibold text-ink">
                One honest check, when you ask.
              </span>{" "}
              Full size, 50%, 25%, and 1px blur decode tests plus contrast. If a
              style cannot scan, we say so.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href={studioHref} className={qoraButtonClass({ size: "md" })}>
            Open in full studio
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            No account · ECC H
          </span>
        </div>
      </div>

      <div className="flex flex-col rounded-[1.6rem] border border-white/85 bg-[linear-gradient(180deg,#ffffff_0%,#f8f6ff_100%)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
            <span className="size-1.5 rounded-full bg-qora" />
            Live preview
          </span>
          <span className="rounded-full border border-hairline bg-white/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
            {activeStyle.name}
          </span>
        </div>

        <div
          className="relative mt-3 flex aspect-square w-full items-center justify-center overflow-hidden rounded-[1.35rem] border border-white/90 bg-[#faf8ff] p-5 shadow-[inset_0_1px_2px_rgba(54,34,143,0.06)] sm:p-8"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(109,74,255,0.09) 0.8px, transparent 1.2px)",
            backgroundSize: "18px 18px",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-white/65 blur-2xl"
          />
          {plan && settings ? (
            <canvas
              ref={canvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              role="img"
              aria-label={`QR code preview for ${settings.text}`}
              className="relative h-auto max-h-[360px] w-auto max-w-full drop-shadow-[0_22px_36px_rgba(36,22,100,0.16)]"
            />
          ) : (
            <div className="relative flex max-w-[22ch] flex-col items-center gap-3 text-center text-muted-foreground">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-qora/15 bg-white/70 text-qora">
                <QrCode className="size-6" aria-hidden="true" />
              </span>
              <p
                className={cn(
                  "text-sm leading-relaxed",
                  previewError && "text-destructive",
                )}
                role={previewError ? "alert" : undefined}
              >
                {previewMessage}
              </p>
            </div>
          )}
        </div>

        {plan ? (
          <div className="mt-4 grid gap-2.5">
            <button
              type="button"
              onClick={handleCheckScan}
              disabled={!previewReady || isCheckingScan}
              className={qoraButtonClass({
                size: "md",
                variant: "secondary",
                className: "w-full disabled:cursor-not-allowed disabled:opacity-60",
              })}
            >
              {isCheckingScan ? (
                <Loader2
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <ScanLine className="size-4" aria-hidden="true" />
              )}
              {isCheckingScan ? "Checking…" : "Check QR"}
            </button>
            <ScanBadge
              result={scanResult}
              isChecking={isCheckingScan}
              showIdle
            />
            {scanError ? (
              <p
                role="alert"
                className="rounded-xl border border-destructive/35 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive"
              >
                {scanError}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-hairline bg-white/70 p-3 text-xs leading-relaxed text-muted-foreground">
            The Check QR button appears once the link is valid.
          </p>
        )}
      </div>
    </div>
  );
}
