"use client";

import { useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { RotateCcw, Sparkles } from "lucide-react";

import { ColorControl } from "@/components/studio/color-control";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { evaluateFillContrast } from "@/lib/contrast";
import { isPaidPlan } from "@/lib/entitlements";
import {
  ARTISTIC_STYLES,
  QR_STYLES,
  getStyleIdForSettings,
  type QRStyleId,
} from "@/lib/presets";
import { useStudioStore } from "@/lib/studio-store";
import { useLicensePlan } from "@/lib/use-license-plan";
import { cn } from "@/lib/utils";
import type { ArtisticStyle, Fill, FinderShape, ModuleShape } from "@/types";

const SWATCH_PATTERN = [
  "11111",
  "10001",
  "10111",
  "00101",
  "11101",
];

export function QRStyleSwatch({ styleId }: { styleId: QRStyleId }) {
  const definition = QR_STYLES.find((style) => style.id === styleId);
  if (!definition) {
    return null;
  }

  const cell = 8;
  const gap = 1.4;
  const offset = 3;

  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="size-11 shrink-0 rounded-xl border border-white bg-white shadow-[0_4px_10px_-6px_rgba(25,10,60,0.4)]"
    >
      <rect width="48" height="48" rx="9" fill="#ffffff" />
      {SWATCH_PATTERN.flatMap((row, y) =>
        Array.from(row).map((value, x) => {
          if (value !== "1") {
            return null;
          }
          const px = offset + x * (cell + gap);
          const py = offset + y * (cell + gap);
          if (definition.moduleShape === "dot") {
            return (
              <circle
                key={`${x}-${y}`}
                cx={px + cell / 2}
                cy={py + cell / 2}
                r={cell * 0.34}
                fill="#141414"
              />
            );
          }
          if (definition.moduleShape === "thin") {
            return (
              <rect
                key={`${x}-${y}`}
                x={px + cell * 0.24}
                y={py + cell * 0.24}
                width={cell * 0.52}
                height={cell * 0.52}
                rx={cell * 0.08}
                fill="#141414"
              />
            );
          }
          return (
            <rect
              key={`${x}-${y}`}
              x={px}
              y={py}
              width={cell}
              height={cell}
              rx={
                definition.moduleShape === "smooth"
                  ? cell * 0.42
                  : definition.moduleShape === "rounded"
                    ? cell * 0.28
                    : 0
              }
              fill="#141414"
            />
          );
        }),
      )}
    </svg>
  );
}

function fillColor(fill: Fill, fallback: string): string {
  return fill.colors[0] ?? fallback;
}

export function StyleControls() {
  const settings = useStudioStore((state) => state.settings);
  const updateSettings = useStudioStore((state) => state.updateSettings);
  const applyStyle = useStudioStore((state) => state.applyStyle);
  const resetStyle = useStudioStore((state) => state.resetStyle);
  const licensePlan = useLicensePlan();
  const isPaid = isPaidPlan(licensePlan);
  const [activePicker, setActivePicker] = useState<
    "background" | "finder" | "fill" | null
  >(null);
  const lastShapeRef = useRef<{
    moduleShape: ModuleShape;
    finderShape: FinderShape;
  }>({
    moduleShape: settings.moduleShape === "dot" ? "rounded" : settings.moduleShape,
    finderShape: settings.finderShape === "circle" ? "rounded" : settings.finderShape,
  });

  const activeStyleId = getStyleIdForSettings(
    settings.moduleShape,
    settings.finderShape,
  );
  const artisticIndex = Math.max(
    0,
    ARTISTIC_STYLES.findIndex(
      (style) => style.id === settings.artisticStyle,
    ) + 1,
  );
  const activeArtisticName =
    artisticIndex === 0
      ? "None"
      : (ARTISTIC_STYLES[artisticIndex - 1]?.name ?? "None");
  const activeArtisticDescription =
    artisticIndex === 0
      ? "Standard QR modules using your selected shape."
      : (ARTISTIC_STYLES[artisticIndex - 1]?.description ?? "");
  const roundDots =
    settings.moduleShape === "dot" || settings.finderShape === "circle";
  const background = settings.background;
  const moduleFill = settings.fill;
  const finderFill = settings.finderFill;
  const hasSeparateFinder = Boolean(finderFill);
  const contrast = evaluateFillContrast(moduleFill, background);
  const pixelColor = fillColor(moduleFill, "#141414");
  const backgroundHex = fillColor(background, "#ffffff");
  const maxPngSize = isPaid ? 2000 : 1000;
  const pngSize = Math.min(
    maxPngSize,
    Math.max(100, Math.round(settings.size)),
  );

  function selectStyle(styleId: QRStyleId) {
    const definition = QR_STYLES.find((style) => style.id === styleId);
    if (!definition) {
      return;
    }
    lastShapeRef.current = {
      moduleShape: definition.moduleShape,
      finderShape: definition.finderShape,
    };
    applyStyle(styleId);
  }

  function setArtisticStyle(index: number) {
    const next: ArtisticStyle =
      index <= 0 ? "none" : (ARTISTIC_STYLES[index - 1]?.id ?? "none");
    updateSettings({ artisticStyle: next });
  }

  function setRoundDots(checked: boolean) {
    if (checked) {
      if (!roundDots) {
        lastShapeRef.current = {
          moduleShape:
            settings.moduleShape === "dot" ? "rounded" : settings.moduleShape,
          finderShape:
            settings.finderShape === "circle" ? "rounded" : settings.finderShape,
        };
      }
      updateSettings({ moduleShape: "dot", finderShape: "circle" });
      return;
    }
    updateSettings(lastShapeRef.current);
  }

  function setSolidColor(
    key: "fill" | "background" | "finderFill",
    color: string,
  ) {
    if (key === "finderFill") {
      updateSettings({ finderFill: { kind: "solid", colors: [color] } });
      return;
    }
    updateSettings({ [key]: { kind: "solid", colors: [color] } });
  }

  return (
    <section className="glass overflow-hidden rounded-[1.75rem] text-ink">
      <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-qora-soft font-mono text-[10px] font-semibold tracking-[0.06em] text-qora-strong tabular-nums">
            02
          </span>
          <div>
            <h2 className="font-display text-xl leading-none font-semibold tracking-[-0.035em] text-ink">
              Customize QR Code
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Choose a shape, colors, logo, and margins.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetStyle}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-qora-soft hover:text-qora-strong"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      </header>

      <div className="grid gap-5 px-5 pb-5 sm:px-6 sm:pb-6">
        <fieldset className="grid gap-2.5">
          <legend className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Style
          </legend>
          <div className="grid grid-cols-5 gap-1.5">
            {QR_STYLES.map((style) => {
              const active = activeStyleId === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => selectStyle(style.id)}
                  aria-pressed={active}
                  title={style.description}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border bg-white/55 px-1 py-2 text-center transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_24px_-16px_rgba(52,20,120,0.55)]",
                    active
                      ? "border-qora/45 bg-white ring-2 ring-qora/20"
                      : "border-hairline",
                  )}
                >
                  <QRStyleSwatch styleId={style.id} />
                  <span className="truncate text-[10px] font-semibold text-ink">
                    {style.name}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="grid gap-2.5 rounded-2xl border border-hairline bg-white/45 p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <legend className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                <Sparkles className="size-3.5 text-qora" aria-hidden="true" />
                Artistic style
              </legend>
              <p className="mt-1 text-xs font-medium text-ink">
                {activeArtisticName}
              </p>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {activeArtisticDescription}
              </p>
            </div>
          </div>
          <Slider
            min={0}
            max={ARTISTIC_STYLES.length}
            step={1}
            value={[artisticIndex]}
            onValueChange={(value) => {
              const index = Array.isArray(value) ? value[0] : value;
              setArtisticStyle(index);
            }}
            aria-label="Artistic style"
          />
          <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.04em] text-muted-foreground">
            <span>None</span>
            {ARTISTIC_STYLES.map((style) => (
              <span key={style.id}>{style.name.split(" ")[0]}</span>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Color
          </legend>

          <div className="rounded-2xl border border-hairline bg-white/45 p-3">
            <div className="grid grid-cols-3 gap-2">
              <ColorControl
                id="qr-background-color"
                label="Background"
                value={backgroundHex}
                showPicker={false}
                pickerOpen={activePicker === "background"}
                onPickerOpenChange={(open) =>
                  setActivePicker((current) =>
                    open
                      ? "background"
                      : current === "background"
                        ? null
                        : current,
                  )
                }
                onChange={(color) => setSolidColor("background", color)}
              />
              <ColorControl
                id="qr-finder-color"
                label="Squares"
                value={fillColor(finderFill ?? moduleFill, pixelColor)}
                showPicker={false}
                pickerOpen={activePicker === "finder"}
                onPickerOpenChange={(open) =>
                  setActivePicker((current) =>
                    open ? "finder" : current === "finder" ? null : current,
                  )
                }
                onChange={(color) => setSolidColor("finderFill", color)}
              />
              <ColorControl
                id="qr-fill-color"
                label="Pixels"
                value={pixelColor}
                showPicker={false}
                pickerOpen={activePicker === "fill"}
                onPickerOpenChange={(open) =>
                  setActivePicker((current) =>
                    open ? "fill" : current === "fill" ? null : current,
                  )
                }
                onChange={(color) => setSolidColor("fill", color)}
              />
            </div>

            {hasSeparateFinder ? (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => updateSettings({ finderFill: undefined })}
                  className="h-7 rounded-full border border-hairline bg-white px-2.5 text-[10px] font-medium text-muted-foreground transition-colors hover:border-qora/40 hover:text-qora-strong"
                >
                  Match squares to pixels
                </button>
              </div>
            ) : null}

            {activePicker ? (
              <div className="mt-3 grid gap-2 rounded-xl border border-hairline bg-white/80 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {activePicker === "background"
                      ? "Background color"
                      : activePicker === "finder"
                        ? "Squares color"
                        : "Pixels color"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePicker(null)}
                    className="h-7 rounded-full border border-hairline bg-white px-2.5 text-[10px] font-medium text-muted-foreground transition-colors hover:border-qora/40 hover:text-qora-strong"
                  >
                    Done
                  </button>
                </div>
                <HexColorPicker
                  color={
                    activePicker === "background"
                      ? backgroundHex
                      : activePicker === "finder"
                        ? fillColor(finderFill ?? moduleFill, pixelColor)
                        : pixelColor
                  }
                  onChange={(color) => {
                    if (activePicker === "background") {
                      setSolidColor("background", color);
                    } else if (activePicker === "finder") {
                      setSolidColor("finderFill", color);
                    } else {
                      setSolidColor("fill", color);
                    }
                  }}
                  style={{ width: "100%", height: 164 }}
                  aria-label={`${
                    activePicker === "background"
                      ? "Background"
                      : activePicker === "finder"
                        ? "Squares"
                        : "Pixels"
                  } saturation and brightness`}
                />
              </div>
            ) : null}
          </div>

          {contrast.status !== "passed" ? (
            <p
              role="status"
              className={cn(
                "rounded-xl px-3 py-2 text-[11px] leading-relaxed",
                contrast.status === "failed"
                  ? "bg-red-50 text-red-900"
                  : "bg-amber-50 text-amber-900",
              )}
            >
              Low contrast: many scanners need a dark code on a light
              background.
            </p>
          ) : null}
        </fieldset>

        <fieldset className="grid gap-4 rounded-2xl border border-hairline bg-white/45 p-3">
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Outer margin
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {Math.max(4, Math.round(settings.quietZone))} modules
              </span>
            </div>
            <Slider
              min={4}
              max={8}
              step={1}
              value={[Math.max(4, Math.round(settings.quietZone))]}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value[0] : value;
                updateSettings({ quietZone: next });
              }}
              aria-label="Outer margin quiet zone modules"
            />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Quiet-zone margin around the code keeps it easy to scan.
            </p>
          </div>

          <div className="grid gap-2 border-t border-hairline pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                PNG size
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {pngSize}px
              </span>
            </div>
            <Slider
              min={100}
              max={maxPngSize}
              step={4}
              value={[pngSize]}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value[0] : value;
                updateSettings({
                  size: Math.min(maxPngSize, Math.max(100, next)),
                });
              }}
              aria-label="PNG export size"
            />
            {!isPaid ? (
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Free exports are watermarked up to 1000 px. Clean QR unlocks
                up to 2000 px and custom sizes.
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-hairline pt-4">
            <div>
              <span className="text-xs font-medium text-ink">Round dots</span>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Use circular modules and finder eyes.
              </p>
            </div>
            <Switch
              checked={roundDots}
              onCheckedChange={setRoundDots}
              aria-label="Round dots"
            />
          </div>
        </fieldset>
      </div>
    </section>
  );
}
