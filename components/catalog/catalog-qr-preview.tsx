"use client";

import { useEffect, useRef, useState } from "react";

import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";
import { cn } from "@/lib/utils";
import type { StyleSettings } from "@/types";

interface CatalogQrPreviewProps {
  settings: StyleSettings;
  ariaLabel: string;
  className?: string;
}

export function CatalogQrPreview({
  settings,
  ariaLabel,
  className,
}: CatalogQrPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failedSettings, setFailedSettings] = useState<StyleSettings | null>(
    null,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let cancelled = false;

    void Promise.resolve()
      .then(() => {
        const qr = createQrCode(settings.text.trim());
        const plan = buildRenderPlan(qr, settings);

        return drawRenderPlan(canvas, plan);
      })
      .catch(() => {
        if (!cancelled) {
          setFailedSettings(settings);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [settings]);

  const renderFailed = failedSettings === settings;

  return (
    <div className={cn("relative", className)}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel}
        className="block h-auto w-auto max-h-full max-w-full object-contain drop-shadow-[0_14px_24px_rgba(20,20,20,0.16)]"
      />
      {renderFailed ? (
        <p
          role="alert"
          className="absolute inset-x-2 bottom-2 rounded-lg border border-border bg-background/95 p-2 text-center text-[11px] leading-relaxed text-muted-foreground"
        >
          Preview unavailable.
        </p>
      ) : null}
    </div>
  );
}
