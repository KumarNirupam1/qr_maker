"use client";

import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";

import { ColorControl } from "@/components/studio/color-control";
import { StudioPanel } from "@/components/studio/studio-panel";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { STYLE_PRESETS, type StylePreset } from "@/lib/presets";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@/lib/utils";
import type { Fill, FinderShape, ModuleShape } from "@/types";

const MODULE_SHAPES: { value: ModuleShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Connected" },
  { value: "dot", label: "Dot" },
  { value: "halftone", label: "Halftone" },
  { value: "pixel", label: "Pixel" },
  { value: "hatch", label: "Hatch" },
  { value: "circuit", label: "Circuit" },
];

const FINDER_SHAPES: { value: FinderShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
];

const SEGMENT_CLASS =
  "h-8 rounded-xl border-0 bg-transparent text-xs font-medium text-muted-foreground shadow-none data-[state=on]:bg-white data-[state=on]:text-ink data-[state=on]:shadow-[0_2px_10px_-2px_rgba(56,22,120,0.22)]";

function fillSignature(fill: Fill) {
  return `${fill.kind}:${fill.colors.join(",")}:${fill.angle ?? 0}`;
}

function PresetSwatch({ preset }: { preset: StylePreset }) {
  const background =
    preset.fill.kind === "gradient" && preset.fill.colors.length > 1
      ? `linear-gradient(${(preset.fill.angle ?? 45) + 90}deg, ${preset.fill.colors.join(", ")})`
      : (preset.fill.colors[0] ?? "#141414");

  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-black/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_10px_-4px_rgba(25,10,60,0.35)]"
      style={{ background }}
    >
      <span
        className="size-2.5 rounded-full"
        style={{
          backgroundColor: preset.background.colors[0] ?? "#ffffff",
        }}
      />
    </span>
  );
}

export interface StyleControlsProps {
  presets?: readonly StylePreset[];
}

export function StyleControls({
  presets = STYLE_PRESETS,
}: StyleControlsProps = {}) {
  const settings = useStudioStore((state) => state.settings);
  const updateSettings = useStudioStore((state) => state.updateSettings);
  const applyPreset = useStudioStore((state) => state.applyPreset);
  const resetStyle = useStudioStore((state) => state.resetStyle);

  const activePresetId = presets.find(
    (preset) =>
      preset.moduleShape === settings.moduleShape &&
      preset.finderShape === settings.finderShape &&
      fillSignature(preset.fill) === fillSignature(settings.fill) &&
      fillSignature(preset.background) === fillSignature(settings.background) &&
      Math.abs(preset.grain - settings.grain) < 0.001 &&
      Math.abs(preset.halftoneStrength - settings.halftoneStrength) < 0.001,
  )?.id;

  const fillKind = settings.fill.kind;
  const fillColors = settings.fill.colors;
  const gradientAngle = settings.fill.angle ?? 45;

  function updateFillColor(index: number, color: string) {
    const colors = [...fillColors];
    colors[index] = color;
    updateSettings({ fill: { ...settings.fill, colors } });
  }

  function setFillKind(kind: Fill["kind"]) {
    if (kind === settings.fill.kind) {
      return;
    }

    if (kind === "solid") {
      updateSettings({
        fill: { kind: "solid", colors: [fillColors[0] ?? "#141414"] },
      });
      return;
    }

    updateSettings({
      fill: {
        kind: "gradient",
        colors: [fillColors[0] ?? "#141414", fillColors[1] ?? "#6d4aff"],
        angle: settings.fill.angle ?? 45,
      },
    });
  }

  function setFillAngle(value: number | readonly number[]) {
    const angle = Array.isArray(value) ? value[0] : value;
    updateSettings({
      fill: { ...settings.fill, kind: "gradient", angle },
    });
  }

  return (
    <StudioPanel
      step="02"
      title="Style"
      description="Pick a preset or shape the modules yourself."
      headerAction={
        <button
          type="button"
          onClick={resetStyle}
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-qora-soft hover:text-qora-strong"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      }
      footer={
        <span>Error correction is always High (H).</span>
      }
    >
      <div className="grid gap-5">
        <div className="grid gap-2.5">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Presets
          </p>
          {presets.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-hairline px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
              No presets are published right now. Use the controls below to
              style the code manually.
            </p>
          ) : (
            <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto p-0.5">
              {presets.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    aria-pressed={active}
                    className={cn(
                      "flex min-w-0 items-center gap-2.5 rounded-2xl border bg-white/55 px-2.5 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_24px_-16px_rgba(52,20,120,0.55)]",
                      active
                        ? "border-qora/45 bg-white ring-2 ring-qora/20"
                        : "border-hairline",
                    )}
                  >
                    <PresetSwatch preset={preset} />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-xs font-semibold text-ink">
                        {preset.name}
                      </span>
                      <span className="truncate text-[10px] text-muted-foreground">
                        {preset.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Module shape
          </legend>
          <ToggleGroup
            value={[settings.moduleShape]}
            onValueChange={(value) => {
              const shape = value[0] as ModuleShape | undefined;
              if (shape) {
                updateSettings({ moduleShape: shape });
              }
            }}
            variant="outline"
            spacing={0}
            className="grid w-full grid-cols-3 gap-1 rounded-2xl bg-qora-soft/55 p-1"
          >
            {MODULE_SHAPES.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className={cn("w-full", SEGMENT_CLASS)}
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Finder shape
          </legend>
          <ToggleGroup
            value={[settings.finderShape]}
            onValueChange={(value) => {
              const shape = value[0] as FinderShape | undefined;
              if (shape) {
                updateSettings({ finderShape: shape });
              }
            }}
            variant="outline"
            spacing={0}
            className="grid w-full grid-cols-3 gap-1 rounded-2xl bg-qora-soft/55 p-1"
          >
            {FINDER_SHAPES.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className={cn("w-full", SEGMENT_CLASS)}
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Fill
          </legend>
          <ToggleGroup
            value={[fillKind]}
            onValueChange={(value) => {
              const kind = value[0];
              if (kind === "solid" || kind === "gradient") {
                setFillKind(kind);
              }
            }}
            variant="outline"
            spacing={0}
            className="grid w-full grid-cols-2 gap-1 rounded-2xl bg-qora-soft/55 p-1"
          >
            <ToggleGroupItem
              value="solid"
              className={cn("w-full", SEGMENT_CLASS)}
            >
              Solid
            </ToggleGroupItem>
            <ToggleGroupItem
              value="gradient"
              className={cn("w-full", SEGMENT_CLASS)}
            >
              Gradient
            </ToggleGroupItem>
          </ToggleGroup>

          {fillKind === "solid" ? (
            <ColorControl
              id="qr-fill-color"
              label="Code color"
              value={fillColors[0] ?? "#141414"}
              onChange={(color) => updateFillColor(0, color)}
            />
          ) : (
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <ColorControl
                  id="qr-fill-from"
                  label="From"
                  value={fillColors[0] ?? "#141414"}
                  onChange={(color) => updateFillColor(0, color)}
                />
                <ColorControl
                  id="qr-fill-to"
                  label="To"
                  value={fillColors[1] ?? "#6d4aff"}
                  onChange={(color) => updateFillColor(1, color)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Angle
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {gradientAngle}°
                  </span>
                </div>
                <Slider
                  min={0}
                  max={360}
                  step={5}
                  value={[gradientAngle]}
                  onValueChange={setFillAngle}
                  aria-label="Gradient angle"
                />
              </div>
            </div>
          )}
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Background
          </legend>
          <ColorControl
            id="qr-background-color"
            label="Color"
            value={settings.background.colors[0] ?? "#ffffff"}
            onChange={(color) =>
              updateSettings({
                background: { kind: "solid", colors: [color] },
              })
            }
          />
        </fieldset>

        <details className="group rounded-2xl border border-hairline bg-white/55 open:bg-white/75">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-ink marker:hidden [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2">
              <SlidersHorizontal
                className="size-4 text-qora"
                aria-hidden="true"
              />
              Fine-tune texture
            </span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="grid gap-4 border-t border-hairline px-4 pt-4 pb-4">
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Paper grain
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {Math.round(settings.grain * 100)}%
                </span>
              </div>
              <Slider
                min={0}
                max={100}
                step={5}
                value={[Math.round(settings.grain * 100)]}
                onValueChange={(value) => {
                  const pct = Array.isArray(value) ? value[0] : value;
                  updateSettings({ grain: pct / 100 });
                }}
                aria-label="Paper grain strength"
              />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Applies to light areas only so dark modules stay crisp.
              </p>
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Halftone variation
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {Math.round(settings.halftoneStrength * 100)}%
                </span>
              </div>
              <Slider
                min={0}
                max={100}
                step={5}
                value={[Math.round(settings.halftoneStrength * 100)]}
                onValueChange={(value) => {
                  const pct = Array.isArray(value) ? value[0] : value;
                  updateSettings({ halftoneStrength: pct / 100 });
                }}
                aria-label="Halftone dot variation"
              />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Used when the module shape is set to Halftone.
              </p>
            </div>
          </div>
        </details>
      </div>
    </StudioPanel>
  );
}
