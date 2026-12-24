"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import {
  DEFAULT_SETTINGS,
  getStylePatch,
  type QRStyleId,
} from "@/lib/presets";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";
import type { ArtisticStyle, Fill } from "@/types";

interface LandingQrPreviewProps {
  styleId?: QRStyleId;
  artisticStyle?: ArtisticStyle;
  fill?: Fill;
  background?: Fill;
  text?: string;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

export function LandingQrPreview({
  styleId = "classic",
  artisticStyle = "none",
  fill,
  background,
  text = "https://example.com",
  size = 480,
  className = "h-auto w-full",
  ariaLabel = "Example QR code preview",
}: LandingQrPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderFailed, setRenderFailed] = useState(false);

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
          ...getStylePatch(styleId),
          artisticStyle,
          fill: fill ?? DEFAULT_SETTINGS.fill,
          background: background ?? DEFAULT_SETTINGS.background,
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
  }, [styleId, artisticStyle, fill, background, size, text]);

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
