"use client";

import { useMemo, useState } from "react";
import { Lock } from "lucide-react";

import { ColorControl } from "@/components/studio/color-control";
import { FrameUpgradeDialog } from "@/components/studio/frame-upgrade-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { isProPlan } from "@/lib/entitlements";
import {
  FRAME_COLLECTION,
  getFrameCollectionDesign,
} from "@/lib/frame-collection";
import { CLASSIC_FRAME_KIND_OPTIONS } from "@/lib/frame-kinds";
import { createQrCode } from "@/lib/qr";
import { buildRenderPlan } from "@/lib/render/plan";
import { buildSvgMarkup } from "@/lib/render/svg";
import { useStudioStore } from "@/lib/studio-store";
import { useLicensePlan } from "@/lib/use-license-plan";
import { cn } from "@/lib/utils";
import type { FrameOptions, StyleSettings } from "@/types";

const DEFAULT_FRAME_LABEL = "Scan me";
const FALLBACK_COLOR = "#141414";
const SAMPLE_QR_TEXT = "https://qora.studio/scan";
const THUMBNAIL_SIZE = 240;

interface FramePickerProps {
  checkoutEnabled?: boolean;
}

export function FramePicker({ checkoutEnabled = false }: FramePickerProps = {}) {
  const licensePlan = useLicensePlan();
  const isPro = isProPlan(licensePlan);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const frame = useStudioStore((state) => state.settings.frame);
  const fill = useStudioStore((state) => state.settings.fill);
  const background = useStudioStore((state) => state.settings.background);
  const finderFill = useStudioStore((state) => state.settings.finderFill);
  const artisticStyle = useStudioStore((state) => state.settings.artisticStyle);
  const quietZone = useStudioStore((state) => state.settings.quietZone);
  const moduleShape = useStudioStore((state) => state.settings.moduleShape);
  const finderShape = useStudioStore((state) => state.settings.finderShape);
  const text = useStudioStore((state) => state.settings.text);
  const updateSettings = useStudioStore((state) => state.updateSettings);

  const activeDesign = getFrameCollectionDesign(frame.kind);
  const labelColor =
    frame.labelColor ??
    activeDesign?.labelColor ??
    fill.colors[0] ??
    FALLBACK_COLOR;

  const previewQr = useMemo(() => {
    const source = text.trim() || SAMPLE_QR_TEXT;
    try {
      return createQrCode(source);
    } catch {
      return createQrCode(SAMPLE_QR_TEXT);
    }
  }, [text]);

  const previewStyle = useMemo(
    () => ({
      fill,
      finderFill,
      background,
      artisticStyle,
      quietZone,
      moduleShape,
      finderShape,
    }),
    [
      fill,
      finderFill,
      background,
      artisticStyle,
      quietZone,
      moduleShape,
      finderShape,
    ],
  );

  const previews = useMemo(() => {
    if (!previewQr) {
      return [];
    }

    return FRAME_COLLECTION.map((design) => {
      const previewSettings: StyleSettings = {
        payloadType: "url",
        text: SAMPLE_QR_TEXT,
        ...previewStyle,
        frame: {
          kind: design.id,
          label: design.defaultLabel,
          labelColor: design.labelColor,
        },
        grain: 0,
        halftoneStrength: 0,
        size: THUMBNAIL_SIZE,
      };

      const markup = buildSvgMarkup(buildRenderPlan(previewQr, previewSettings));
      return {
        design,
        src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`,
      };
    });
  }, [previewQr, previewStyle]);

  function setFrameKind(kind: FrameOptions["kind"]) {
    if (kind === frame.kind) {
      return;
    }

    if (kind === "none") {
      updateSettings({ frame: { ...frame, kind } });
      return;
    }

    const currentDesign = getFrameCollectionDesign(frame.kind);
    const nextDesign = getFrameCollectionDesign(kind);
    const existingLabel = frame.label?.trim();
    const labelIsDefault =
      !existingLabel ||
      existingLabel === DEFAULT_FRAME_LABEL ||
      (currentDesign !== undefined &&
        existingLabel === currentDesign.defaultLabel) ||
      FRAME_COLLECTION.some(
        (design) => design.defaultLabel === existingLabel,
      );
    const baseLabel = labelIsDefault ? "" : existingLabel;

    const existingColor = frame.labelColor?.trim();
    const colorIsDefault =
      !existingColor ||
      (currentDesign !== undefined &&
        existingColor.toLowerCase() ===
          currentDesign.labelColor.toLowerCase()) ||
      FRAME_COLLECTION.some(
        (design) =>
          design.labelColor.toLowerCase() === existingColor.toLowerCase(),
      );

    const nextFrame: FrameOptions = {
      ...frame,
      kind,
      label: baseLabel || nextDesign?.defaultLabel || DEFAULT_FRAME_LABEL,
    };

    if (nextDesign && colorIsDefault) {
      delete nextFrame.labelColor;
    }

    updateSettings({ frame: nextFrame });
  }

  function requestFrameKind(kind: FrameOptions["kind"]) {
    if (kind !== "none" && !isPro) {
      setUpgradeOpen(true);
      return;
    }
    setFrameKind(kind);
  }

  const upgradePreviewSrc = previews[0]?.src ?? null;

  return (
    <>
      <div className="grid gap-5">
        {frame.kind !== "none" ? (
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,140px)] sm:items-end">
            <div className="grid gap-1.5">
              <Label
                htmlFor="frame-label"
                className="text-xs font-medium text-muted-foreground"
              >
                Frame label
              </Label>
              <Input
                id="frame-label"
                value={frame.label ?? ""}
                maxLength={60}
                placeholder={activeDesign?.defaultLabel ?? "Scan for menu"}
                onChange={(event) =>
                  updateSettings({
                    frame: { ...frame, label: event.target.value },
                  })
                }
                className="h-9 rounded-lg border-input bg-background px-3 text-sm"
              />
            </div>
            <ColorControl
              id="frame-label-color"
              label="Label colour"
              value={labelColor}
              onChange={(color) =>
                updateSettings({
                  frame: { ...frame, labelColor: color },
                })
              }
            />
          </div>
        ) : null}

        <fieldset className="grid gap-2">
          <legend className="text-xs font-medium text-muted-foreground">
            Classic layouts
          </legend>
          <ToggleGroup
            value={[frame.kind]}
            onValueChange={(value) => {
              const kind = value[0] as FrameOptions["kind"] | undefined;
              if (kind) {
                requestFrameKind(kind);
              }
            }}
            variant="outline"
            spacing={0}
            className="grid w-full grid-cols-2 gap-1 rounded-lg border border-border bg-muted/40 p-1 sm:grid-cols-4"
          >
            {CLASSIC_FRAME_KIND_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="h-8 w-full gap-1 rounded-md border-0 bg-transparent px-2 text-xs font-medium whitespace-nowrap text-muted-foreground shadow-none data-[pressed]:bg-background data-[pressed]:text-foreground data-[pressed]:ring-1 data-[pressed]:ring-border"
              >
                {option.value !== "none" && !isPro ? (
                  <Lock className="size-3 shrink-0" aria-hidden="true" />
                ) : null}
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>

        <div className="grid gap-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Illustrated collection
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Original artwork generated in code. Preview any frame free; clean
              files unlock with Pro.
            </p>
          </div>

          <div
            role="group"
            aria-label="Illustrated frame collection"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {previews.map(({ design, src }) => {
              const selected = frame.kind === design.id;

              return (
                <button
                  key={design.id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${design.name} frame`}
                  onClick={() => requestFrameKind(design.id)}
                  className={cn(
                    "group relative flex min-w-0 flex-col overflow-hidden rounded-lg border bg-background p-1.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                    selected
                      ? "border-qora ring-1 ring-qora"
                      : "border-border hover:border-foreground/25",
                  )}
                >
                  <span className="relative block aspect-square w-full overflow-hidden rounded-md bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="pointer-events-none block h-full w-full object-contain"
                    />
                    {!isPro ? (
                      <span
                        title="Pro feature"
                        className="absolute top-1.5 right-1.5 inline-flex size-5 items-center justify-center rounded-full border border-border bg-background/95 text-muted-foreground"
                      >
                        <Lock className="size-3" aria-hidden="true" />
                        <span className="sr-only">Locked — Pro feature</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1.5 flex min-w-0 items-start justify-between gap-1.5 px-0.5 pb-0.5">
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium text-foreground">
                        {design.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                        {design.defaultLabel}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex shrink-0 items-center gap-0.5"
                    >
                      <span
                        className="size-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: design.palette.outer }}
                      />
                      <span
                        className="size-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: design.palette.accent }}
                      />
                      <span
                        className="size-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: design.palette.panel }}
                      />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <FrameUpgradeDialog
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        previewSrc={upgradePreviewSrc}
        licensePlan={licensePlan}
        checkoutEnabled={checkoutEnabled}
      />
    </>
  );
}
