"use client";

import { useEffect, useRef } from "react";

import {
  buildPublishEvidence,
  type PublishEvidenceDraft,
} from "@/lib/admin/catalog-schema";
import { createQrCode } from "@/lib/qr";
import { drawRenderPlan } from "@/lib/render/canvas";
import { buildRenderPlan } from "@/lib/render/plan";
import { runScanCheckAsync } from "@/lib/scan-client";
import type { ScanResult, StyleSettings } from "@/types";

export interface CatalogScanUpdate {
  fingerprint: string;
  isChecking: boolean;
  result: ScanResult | null;
  evidence: PublishEvidenceDraft | null;
  error: string | null;
}

interface CatalogScanPreviewProps {
  settings: StyleSettings;
  fingerprint: string;
  onUpdate: (update: CatalogScanUpdate) => void;
}

const SCAN_DEBOUNCE_MS = 300;

export function CatalogScanPreview({
  settings,
  fingerprint,
  onUpdate,
}: CatalogScanPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let cancelled = false;
    let debounceTimer: number | undefined;
    onUpdate({
      fingerprint,
      isChecking: true,
      result: null,
      evidence: null,
      error: null,
    });

    let plan;
    try {
      const qr = createQrCode(settings.text.trim());
      plan = buildRenderPlan(qr, settings);
    } catch {
      onUpdate({
        fingerprint,
        isChecking: false,
        result: null,
        evidence: null,
        error: "This sample payload cannot be rendered as a QR code. Try a shorter payload.",
      });
      return;
    }

    void drawRenderPlan(canvas, plan)
      .then(() => {
        if (cancelled) return;
        debounceTimer = window.setTimeout(() => {
          if (cancelled) return;
          void runScanCheckAsync(canvas, settings)
            .then((result) => {
              if (cancelled) return;
              onUpdate({
                fingerprint,
                isChecking: false,
                result,
                evidence: buildPublishEvidence(result, settings.text),
                error: null,
              });
            })
            .catch(() => {
              if (cancelled) return;
              onUpdate({
                fingerprint,
                isChecking: false,
                result: null,
                evidence: null,
                error: "ScanCheck could not run in this browser. Try again before publishing.",
              });
            });
        }, SCAN_DEBOUNCE_MS);
      })
      .catch(() => {
        if (cancelled) return;
        onUpdate({
          fingerprint,
          isChecking: false,
          result: null,
          evidence: null,
          error: "The QR preview could not be rendered in this browser.",
        });
      });

    return () => {
      cancelled = true;
      if (debounceTimer !== undefined) {
        window.clearTimeout(debounceTimer);
      }
    };
  }, [fingerprint, settings, onUpdate]);

  return (
    <div className="flex aspect-square w-full items-center justify-center rounded-2xl border border-border bg-white p-5">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Catalog QR preview for ${settings.text.trim()}`}
        className="block h-auto w-auto max-h-full max-w-full object-contain"
      />
    </div>
  );
}
