"use client";

import { RotateCcw } from "lucide-react";

import { ColorControl } from "@/components/studio/color-control";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { STYLE_PRESETS, type StylePreset } from "@/lib/presets";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@/lib/utils";
import type { Fill, FinderShape, ModuleShape } from "@/types";

const MODULE_SHAPES: { value: ModuleShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "dot", label: "Dot" },
  { value: "halftone", label: "Halftone" },
  { value: "pixel", label: "Pixel" },
  { value: "hatch", label: "Hatch" },
];

const FINDER_SHAPES: { value: FinderShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
];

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
      className="flex size-7 shrink-0 items-center justify-center rounded-md border border-black/10 shadow-inner"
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
        colors: [fillColors[0] ?? "#141414", fillColors[1] ?? "#b5431a"],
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
    <Card>
      <CardHeader>
        <CardTitle>Style</CardTitle>
        <CardDescription>
          Start with a preset, then fine-tune the details.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-2">
          <p className="text-xs font-medium text-muted-foreground">Presets</p>
          {presets.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
              No presets are published right now. Use the controls below to
              style the code manually.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => (
                <Button
                  key={preset.id}
                  type="button"
                  variant="outline"
                  onClick={() => applyPreset(preset)}
                  aria-pressed={activePresetId === preset.id}
                  className={cn(
                    "h-auto justify-start gap-2.5 px-3 py-2 text-left",
                    activePresetId === preset.id &&
                      "border-primary bg-primary/5",
                  )}
                >
                  <PresetSwatch preset={preset} />
                  <span className="flex min-w-0 flex-col items-start">
                    <span className="truncate text-xs font-medium">
                      {preset.name}
                    </span>
                    <span className="truncate text-[11px] font-normal text-muted-foreground">
                      {preset.description}
                    </span>
                  </span>
                </Button>
              ))}
            </div>
          )}
        </div>

        <Separator />

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-xs font-medium text-muted-foreground">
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
            className="grid w-full grid-cols-3"
          >
            {MODULE_SHAPES.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="w-full"
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-xs font-medium text-muted-foreground">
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
            className="w-full"
          >
            {FINDER_SHAPES.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="flex-1"
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>

        <Separator />

        <fieldset className="grid gap-3">
          <legend className="mb-2 text-xs font-medium text-muted-foreground">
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
            className="w-full"
          >
            <ToggleGroupItem value="solid" className="flex-1">
              Solid
            </ToggleGroupItem>
            <ToggleGroupItem value="gradient" className="flex-1">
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
                  value={fillColors[1] ?? "#b5431a"}
                  onChange={(color) => updateFillColor(1, color)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Angle
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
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
          <legend className="mb-2 text-xs font-medium text-muted-foreground">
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

        <Separator />

        <fieldset className="grid gap-4">
          <legend className="mb-2 text-xs font-medium text-muted-foreground">
            Texture
          </legend>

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
        </fieldset>
      </CardContent>
      <CardFooter className="justify-between gap-3 border-t bg-muted/30">
        <span className="text-xs text-muted-foreground">
          Error correction is always High (H).
        </span>
        <Button type="button" variant="ghost" size="sm" onClick={resetStyle}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}
