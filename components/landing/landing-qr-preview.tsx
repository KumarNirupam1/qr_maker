"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import {
  DEFAULT_SETTINGS,
  getPresetStyle,
  STYLE_PRESETS,
  type StylePreset,
} from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";

interface LandingQrPreviewProps {
  presetId: string;
  preset?: StylePreset;
  text?: string;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

const FALLBACK_PRESET = STYLE_PRESETS[0];

export function LandingQrPreview({
  presetId,
  preset: suppliedPreset,
  text = "https://example.com",
  size = 480,
  className = "h-auto w-full",
  ariaLabel = "Example QR code preview",
}: LandingQrPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderFailed, setRenderFailed] = useState(false);
  const preset =
    suppliedPreset ??
    STYLE_PRESETS.find((candidate) => candidate.id === presetId) ??
    FALLBACK_PRESET;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let cancelled = false;
    setRenderFailed(false);

    void (async () => {
      try {
        const qr = createQrCode(text);
        const plan = buildRenderPlan(qr, {
          ...DEFAULT_SETTINGS,
          ...getPresetStyle(preset),
          payloadType: "url",
          text,
          size,
          frame: { kind: "none" },
        });

        await drawRenderPlan(canvas, plan);
      } catch {
        if (!cancelled) {
          setRenderFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [preset, size, text]);

  return (
    <div className={cn("relative", className)}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        role="img"
        aria-label={ariaLabel}
        className="block h-auto w-full"
      />
      {renderFailed ? (
        <p
          role="alert"
          className="absolute inset-x-4 bottom-4 rounded-lg border border-border bg-background/95 p-3 text-center text-xs text-muted-foreground"
        >
          This QR preview could not be rendered.
        </p>
      ) : null}
    </div>
  );
}
