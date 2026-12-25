"use client";

import { useRef } from "react";
import { RotateCcw } from "lucide-react";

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

const SWATCH_PATTERN = ["11111", "10001", "10111", "00101", "11101"];

export function QRStyleSwatch({
  styleId,
  className,
}: {
  styleId: QRStyleId;
  className?: string;
}) {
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
      className={cn(
        "size-10 shrink-0 rounded-lg border border-border bg-white",
        className,
      )}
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
  const lastShapeRef = useRef<{
    moduleShape: ModuleShape;
    finderShape: FinderShape;
  }>({
    moduleShape: settings.moduleShape === "dot" ? "rounded" : settings.moduleShape,
    finderShape:
      settings.finderShape === "circle" ? "rounded" : settings.finderShape,
  });

  const activeStyleId = getStyleIdForSettings(
    settings.moduleShape,
    settings.finderShape,
  );
  const artisticIndex = Math.max(
    0,
    ARTISTIC_STYLES.findIndex((style) => style.id === settings.artisticStyle) +
      1,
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
            settings.finderShape === "circle"
              ? "rounded"
              : settings.finderShape,
        };
      }
      updateSettings({ moduleShape: "dot", finderShape: "circle" });
      return;
    }
    updateSettings(lastShapeRef.current);
  }

  return (
    <div className="grid gap-5">
      <fieldset className="grid gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <legend className="text-xs font-medium text-muted-foreground">
            Shape
          </legend>
          <button
            type="button"
            onClick={resetStyle}
            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
        </div>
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
                  "flex min-w-0 flex-col items-center gap-1.5 rounded-lg border bg-background px-1 py-2 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                  active
                    ? "border-qora bg-qora-soft ring-1 ring-qora"
                    : "border-border hover:border-foreground/25 hover:bg-muted/60",
                )}
              >
                <QRStyleSwatch styleId={style.id} />
                <span className="w-full truncate text-[11px] font-medium text-foreground">
                  {style.name}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="grid gap-2.5 rounded-lg border border-border p-3">
        <div className="flex items-start justify-between gap-3">
          <legend className="text-xs font-medium text-muted-foreground">
            Artistic style
          </legend>
          {artisticIndex > 0 ? (
            <span className="rounded-full bg-qora-soft px-2 py-0.5 text-[10px] font-medium text-qora-strong">
              Pro
            </span>
          ) : null}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {activeArtisticName}
          </p>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {activeArtisticDescription}
          </p>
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
        <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
          <span>None</span>
          {ARTISTIC_STYLES.map((style) => (
            <span key={style.id}>{style.name.split(" ")[0]}</span>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-3 rounded-lg border border-border p-3">
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              Outer margin
            </span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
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
            At least 4 modules keeps the code easy to isolate.
          </p>
        </div>

        <div className="grid gap-2 border-t border-border pt-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              PNG size
            </span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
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
              Free proofs are watermarked up to 1000 px. Clean QR unlocks 2000
              px and custom sizes.
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <label htmlFor="round-dots" className="grid gap-0.5">
            <span className="text-xs font-medium text-foreground">
              Round dots
            </span>
            <span className="text-[11px] leading-relaxed text-muted-foreground">
              Circular modules and finder eyes.
            </span>
          </label>
          <Switch
            id="round-dots"
            checked={roundDots}
            onCheckedChange={setRoundDots}
          />
        </div>
      </fieldset>
    </div>
  );
}

export function ColorControls() {
  const settings = useStudioStore((state) => state.settings);
  const updateSettings = useStudioStore((state) => state.updateSettings);

  const background = settings.background;
  const moduleFill = settings.fill;
  const finderFill = settings.finderFill;
  const hasSeparateFinder = Boolean(finderFill);
  const backgroundHex = fillColor(background, "#ffffff");
  const pixelColor = fillColor(moduleFill, "#141414");
  const finderHex = fillColor(finderFill ?? moduleFill, pixelColor);
  const contrast = evaluateFillContrast(moduleFill, background);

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
    <div className="grid gap-3">
      <div className="grid grid-cols-3 gap-2">
        <ColorControl
          id="qr-background-color"
          label="Background"
          value={backgroundHex}
          onChange={(color) => setSolidColor("background", color)}
        />
        <ColorControl
          id="qr-finder-color"
          label="Squares"
          value={finderHex}
          onChange={(color) => setSolidColor("finderFill", color)}
        />
        <ColorControl
          id="qr-fill-color"
          label="Pixels"
          value={pixelColor}
          onChange={(color) => setSolidColor("fill", color)}
        />
      </div>

      {hasSeparateFinder ? (
        <button
          type="button"
          onClick={() => updateSettings({ finderFill: undefined })}
          className="h-8 self-start rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-muted-foreground transition-colors outline-none hover:border-foreground/25 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          Match squares to pixels
        </button>
      ) : null}

      {contrast.status !== "passed" ? (
        <p
          role="status"
          className={cn(
            "rounded-lg px-3 py-2 text-[11px] leading-relaxed",
            contrast.status === "failed"
              ? "bg-red-50 text-red-900"
              : "bg-amber-50 text-amber-900",
          )}
        >
          Low contrast: many scanners need a dark code on a light background.
        </p>
      ) : null}
    </div>
  );
}
