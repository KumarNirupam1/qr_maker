"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Link2, QrCode } from "lucide-react";

import { ScanBadge } from "@/components/studio/scan-badge";
import { Input } from "@/components/ui/input";
import { normalizeUrl } from "@/lib/payload";
import {
  DEFAULT_SETTINGS,
  getPresetStyle,
  STYLE_PRESETS,
  type StylePreset,
} from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";
import { runScanCheck } from "@/lib/scan";
import { cn } from "@/lib/utils";
import { serializeSettingsToSearch } from "@/lib/url-state";
import type { ScanResult, StyleSettings } from "@/types";

const SCAN_CHECK_DEBOUNCE_MS = 300;
const PREVIEW_SIZE = 512;
const MINI_PRESET_IDS = [
  "terracotta-riso",
  "cobalt-statue",
  "pixel-cloud",
];

const MINI_PRESETS = MINI_PRESET_IDS.map((id) =>
  STYLE_PRESETS.find((preset) => preset.id === id),
).filter((preset): preset is StylePreset => preset !== undefined);

const DEFAULT_PRESET = MINI_PRESETS[0] ?? STYLE_PRESETS[0];

function presetBackground(preset: StylePreset): string {
  return preset.background.colors[0] ?? "#ffffff";
}

function presetFill(preset: StylePreset): string {
  if (preset.fill.kind === "gradient" && preset.fill.colors.length > 1) {
    return `linear-gradient(${(preset.fill.angle ?? 45) + 90}deg, ${preset.fill.colors.join(", ")})`;
  }

  return preset.fill.colors[0] ?? "#141414";
}

export function MiniGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [urlInput, setUrlInput] = useState("https://example.com");
  const [presetId, setPresetId] = useState(DEFAULT_PRESET.id);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isCheckingScan, setIsCheckingScan] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const activePreset =
    MINI_PRESETS.find((preset) => preset.id === presetId) ?? DEFAULT_PRESET;
  const normalizedUrl = useMemo(() => normalizeUrl(urlInput), [urlInput]);

  const settings = useMemo<StyleSettings | null>(() => {
    if (!normalizedUrl.ok) {
      return null;
    }

    return {
      ...DEFAULT_SETTINGS,
      ...getPresetStyle(activePreset),
      payloadType: "url",
      text: normalizedUrl.value,
      size: PREVIEW_SIZE,
      frame: { kind: "none" },
    };
  }, [activePreset, normalizedUrl]);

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

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !plan || !settings) {
      setScanResult(null);
      setScanError(null);
      setIsCheckingScan(false);
      return;
    }

    let cancelled = false;
    let debounceTimer: number | undefined;

    setScanResult(null);
    setScanError(null);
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

          try {
            setScanResult(runScanCheck(canvas, settings));
          } catch {
            setScanError("ScanCheck could not complete. Try another style or URL.");
          }
          setIsCheckingScan(false);
        }, SCAN_CHECK_DEBOUNCE_MS);
      })
      .catch(() => {
        if (!cancelled) {
          setScanError("The QR preview could not be drawn. Try another style or URL.");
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

  const studioHref = settings
    ? `/create?${serializeSettingsToSearch({ ...settings, size: 1024 })}`
    : "/create";
  const urlError = normalizedUrl.ok ? null : normalizedUrl.error;

  return (
    <section
      id="try"
      className="scroll-mt-20 border-y border-border/70 bg-card/40"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            Live mini studio
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            A real QR, before you commit to anything.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Type a link, pick a texture, and watch the same scan check the full
            studio uses run right here. No account. Nothing leaves your browser.
          </p>
        </div>

        <div className="mt-8 grid gap-5 rounded-[28px] border border-border bg-background/85 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:p-6">
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card/60 p-5 sm:p-6">
            <div>
              <label
                htmlFor="landing-url"
                className="text-sm font-medium"
              >
                Destination URL
              </label>
              <div className="relative mt-2">
                <Link2
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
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
                  className="h-12 rounded-full bg-background pr-4 pl-10 text-base"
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
                <legend className="text-sm font-medium">Pick a texture</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {MINI_PRESETS.map((preset) => {
                    const selected = preset.id === activePreset.id;

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setPresetId(preset.id)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          selected
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background hover:bg-muted",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="size-4 rounded-full border border-black/10"
                          style={{ background: presetFill(preset) }}
                        />
                        {preset.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-6 rounded-2xl border border-border/80 bg-muted/40 p-4">
                <p className="text-xs font-medium">
                  One honest check, every change
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Full size, 50%, 25%, and 1px blur decode tests plus contrast.
                  If a style cannot scan, we say so.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href={studioHref}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Open in full studio
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                No account · ECC H
              </span>
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Live preview
              </span>
              <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                {activePreset.name}
              </span>
            </div>

            <div
              className="mt-3 flex aspect-square w-full items-center justify-center rounded-xl border border-border/70 p-4 sm:p-6"
              style={{ backgroundColor: presetBackground(activePreset) }}
            >
              {plan && settings ? (
                <canvas
                  ref={canvasRef}
                  width={PREVIEW_SIZE}
                  height={PREVIEW_SIZE}
                  role="img"
                  aria-label={`QR code preview for ${settings.text}`}
                  className="h-auto max-h-[360px] w-auto max-w-full"
                />
              ) : (
                <div className="flex max-w-[22ch] flex-col items-center gap-3 text-center text-[#141414]/65">
                  <span className="flex size-12 items-center justify-center rounded-full border border-current/20">
                    <QrCode className="size-6" aria-hidden="true" />
                  </span>
                  <p
                    className={cn(
                      "text-sm leading-relaxed",
                      previewError && "text-destructive",
                    )}
                    role={previewError ? "alert" : undefined}
                  >
                    {previewError ??
                      "Enter a valid link to see it become a QR code."}
                  </p>
                </div>
              )}
            </div>

            {plan ? (
              <div className="mt-4">
                <ScanBadge
                  result={scanResult}
                  isChecking={isCheckingScan}
                />
                {scanError ? (
                  <p
                    role="alert"
                    className="mt-2 rounded-lg border border-destructive/35 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive"
                  >
                    {scanError}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                The live scan badge appears once the link is valid.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
