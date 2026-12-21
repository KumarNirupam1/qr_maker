"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

import { StudioPanel } from "@/components/studio/studio-panel";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MAX_LOGO_SCALE, MIN_LOGO_SCALE } from "@/lib/render/plan";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@/lib/utils";
import type { LogoOptions } from "@/types";

const MAX_LOGO_PX = 512;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const LOW_RES_THRESHOLD_PX = 96;
const DEFAULT_LOGO_SCALE = 0.18;
const DEFAULT_LOGO_PADDING = 0.75;

const LOGO_SHAPES: { value: LogoOptions["shape"]; label: string }[] = [
  { value: "rounded", label: "Rounded" },
  { value: "square", label: "Square" },
  { value: "circle", label: "Circle" },
];

const SEGMENT_CLASS =
  "h-8 rounded-xl border-0 bg-transparent text-xs font-medium text-muted-foreground shadow-none data-[state=on]:bg-white data-[state=on]:text-ink data-[state=on]:shadow-[0_2px_10px_-2px_rgba(56,22,120,0.22)]";

async function processLogoFile(
  file: File,
): Promise<{ dataUrl: string; isLowRes: boolean }> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Choose an image smaller than 10 MB.");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error("Could not read that image file. Try PNG, JPG, or SVG."));
      img.src = objectUrl;
    });

    const sourceWidth = image.naturalWidth || MAX_LOGO_PX;
    const sourceHeight = image.naturalHeight || MAX_LOGO_PX;
    const isLowRes =
      file.type !== "image/svg+xml" &&
      Math.min(sourceWidth, sourceHeight) < LOW_RES_THRESHOLD_PX;

    const targetSide = Math.min(
      MAX_LOGO_PX,
      Math.max(sourceWidth, sourceHeight, 128),
    );
    const scale = Math.min(
      targetSide / sourceWidth,
      targetSide / sourceHeight,
    );
    const drawWidth = Math.round(sourceWidth * scale);
    const drawHeight = Math.round(sourceHeight * scale);
    const offsetX = Math.round((targetSide - drawWidth) / 2);
    const offsetY = Math.round((targetSide - drawHeight) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = targetSide;
    canvas.height = targetSide;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas image processing is unavailable in this browser.");
    }

    context.clearRect(0, 0, targetSide, targetSide);
    context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

    return {
      dataUrl: canvas.toDataURL("image/png"),
      isLowRes,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function LogoUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const logo = useStudioStore((state) => state.settings.logo);
  const updateSettings = useStudioStore((state) => state.updateSettings);

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    setError(null);
    setWarning(null);
    setIsProcessing(true);

    try {
      const processed = await processLogoFile(file);
      if (processed.isLowRes) {
        setWarning(
          "This logo is under 96 px and may look soft when printed. SVG or a larger PNG works best.",
        );
      }

      updateSettings({
        logo: {
          dataUrl: processed.dataUrl,
          scale: logo?.scale ?? DEFAULT_LOGO_SCALE,
          padding: logo?.padding ?? DEFAULT_LOGO_PADDING,
          shape: logo?.shape ?? "rounded",
        },
      });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load logo.",
      );
    } finally {
      setIsProcessing(false);
    }
  }

  function updateLogo(patch: Partial<LogoOptions>) {
    if (!logo) {
      return;
    }

    updateSettings({
      logo: {
        ...logo,
        ...patch,
      },
    });
  }

  function clearLogo() {
    setError(null);
    setWarning(null);
    updateSettings({ logo: undefined });
  }

  const sizePercent = Math.round((logo?.scale ?? DEFAULT_LOGO_SCALE) * 100);

  return (
    <StudioPanel
      step="03"
      title="Center logo"
      description="Drop in a brand mark. Resized in memory, never uploaded."
      headerAction={
        <span className="font-mono text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
          Max 25%
        </span>
      }
    >
      <div className="grid gap-4">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload center logo"
        />

        {!logo ? (
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => inputRef.current?.click()}
            className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-qora/25 bg-[linear-gradient(135deg,rgba(109,74,255,0.05),rgba(155,216,255,0.12))] px-4 py-6 text-center transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-qora/50 hover:shadow-[0_14px_30px_-22px_rgba(56,22,120,0.6)] focus-visible:ring-3 focus-visible:ring-qora/25 disabled:opacity-60"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl border border-white/80 bg-white text-qora shadow-[0_8px_20px_-12px_rgba(56,22,120,0.5)] transition-transform group-hover:scale-105">
              <ImagePlus className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-ink">
              {isProcessing ? "Resizing logo…" : "Upload PNG, JPG, or SVG"}
            </span>
            <span className="max-w-[230px] text-[11px] leading-relaxed text-muted-foreground">
              Auto-resized to max 512 px · stays on this device
            </span>
          </button>
        ) : (
          <div className="grid gap-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-white/65 p-3">
              <div className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo.dataUrl}
                  alt="Uploaded logo preview"
                  className="size-11 shrink-0 rounded-xl border border-hairline bg-white object-contain p-1"
                />
                <div className="grid min-w-0 gap-0.5">
                  <span className="text-xs font-semibold text-ink">
                    Logo active
                  </span>
                  <span className="truncate font-mono text-[10px] text-muted-foreground">
                    {sizePercent}% width · {logo.shape}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => inputRef.current?.click()}
                  className="h-8 rounded-full border border-hairline bg-white px-3 text-xs font-medium text-ink transition-colors hover:border-qora/40 hover:text-qora-strong disabled:opacity-50"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={clearLogo}
                  aria-label="Remove logo"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Logo size (15–20% recommended)
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {sizePercent}%
                </span>
              </div>
              <Slider
                min={Math.round(MIN_LOGO_SCALE * 100)}
                max={Math.round(MAX_LOGO_SCALE * 100)}
                step={1}
                value={[sizePercent]}
                onValueChange={(value) => {
                  const pct = Array.isArray(value) ? value[0] : value;
                  const clamped = Math.min(
                    MAX_LOGO_SCALE,
                    Math.max(MIN_LOGO_SCALE, pct / 100),
                  );
                  updateLogo({ scale: clamped });
                }}
                aria-label="Logo size percentage"
              />
            </div>

            <fieldset className="grid gap-2">
              <legend className="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Backing shape
              </legend>
              <ToggleGroup
                value={[logo.shape]}
                onValueChange={(value) => {
                  const shape = value[0] as LogoOptions["shape"] | undefined;
                  if (shape) {
                    updateLogo({ shape });
                  }
                }}
                variant="outline"
                spacing={0}
                className="grid w-full grid-cols-3 gap-1 rounded-2xl bg-qora-soft/55 p-1"
              >
                {LOGO_SHAPES.map((option) => (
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
          </div>
        )}

        {warning ? (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
            {warning}
          </p>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-xl bg-destructive/8 px-3 py-2 text-[11px] leading-relaxed text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
    </StudioPanel>
  );
}
