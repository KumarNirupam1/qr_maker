"use client";

import { useMemo, useState } from "react";
import { Lock } from "lucide-react";

import { ColorControl } from "@/components/studio/color-control";
import { FrameUpgradeDialog } from "@/components/studio/frame-upgrade-dialog";
import { StudioPanel } from "@/components/studio/studio-panel";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  FRAME_COLLECTION,
  getFrameCollectionDesign,
} from "@/lib/frame-collection";
import { CLASSIC_FRAME_KIND_OPTIONS } from "@/lib/frame-kinds";
import { isProPlan } from "@/lib/entitlements";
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
const SEGMENT_CLASS =
  "h-8 rounded-xl border-0 bg-transparent text-xs font-medium text-muted-foreground shadow-none data-[state=on]:bg-white data-[state=on]:text-ink data-[state=on]:shadow-[0_2px_10px_-2px_rgba(56,22,120,0.22)]";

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
    frame.labelColor ?? activeDesign?.labelColor ?? fill.colors[0] ?? FALLBACK_COLOR;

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
      (currentDesign !== undefined && existingLabel === currentDesign.defaultLabel) ||
      FRAME_COLLECTION.some((design) => design.defaultLabel === existingLabel);
    const baseLabel = labelIsDefault ? "" : existingLabel;

    const existingColor = frame.labelColor?.trim();
    const colorIsDefault =
      !existingColor ||
      (currentDesign !== undefined &&
        existingColor.toLowerCase() === currentDesign.labelColor.toLowerCase()) ||
      FRAME_COLLECTION.some(
        (design) => design.labelColor.toLowerCase() === existingColor.toLowerCase(),
      );

    const nextFrame: FrameOptions = {
      ...frame,
      kind,
      label: baseLabel || nextDesign?.defaultLabel || DEFAULT_FRAME_LABEL,
    };

    if (nextDesign) {
      if (colorIsDefault) {
        delete nextFrame.labelColor;
      }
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
      <StudioPanel
      step="02"
      title="Frame"
      description="Finish the code with a classic layout or one of 17 original illustrated frames. Every frame keeps the quiet zone intact."
      headerAction={
        <span className="inline-flex items-center rounded-full border border-qora/15 bg-qora-soft/70 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.05em] text-qora-strong uppercase">
          17 Pro frames
        </span>
      }
      footer={
        frame.kind === "none"
          ? "No frame keeps the quiet zone tight."
          : activeDesign
            ? `${activeDesign.name} is preview-ready. Clean downloads unlock with Pro.`
            : "The 4-module quiet zone is preserved inside every frame."
      }
    >
      <div className="grid gap-5">
        {frame.kind !== "none" ? (
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="grid gap-2">
              <Label
                htmlFor="frame-label"
                className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
              >
                Label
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
                className="h-10 rounded-xl border-hairline bg-white/70 px-3 text-sm"
              />
            </div>
            <ColorControl
              id="frame-label-color"
              label="Label color"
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
          <legend className="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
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
            className="grid w-full grid-cols-2 gap-1 rounded-2xl bg-qora-soft/55 p-1 sm:grid-cols-4"
          >
            {CLASSIC_FRAME_KIND_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className={cn("w-full whitespace-nowrap", SEGMENT_CLASS)}
              >
                {option.value !== "none" && !isPro ? (
                  <Lock className="size-3 shrink-0" aria-hidden="true" />
                ) : null}
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>

        <div className="grid gap-2.5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Unified frame collection
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Original artwork generated in code. Preview any frame free; clean files are a Pro feature.
              </p>
            </div>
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
                    "group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white/75 p-1.5 text-left transition-[border-color,box-shadow,transform] duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-qora/25",
                    selected
                      ? "border-qora shadow-[0_10px_26px_-16px_rgba(56,22,120,0.55)]"
                      : "border-hairline hover:-translate-y-0.5 hover:border-qora/35 hover:shadow-[0_10px_22px_-18px_rgba(56,22,120,0.4)]",
                  )}
                >
                  <span className="relative block aspect-square w-full overflow-hidden rounded-[0.85rem] bg-white">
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
                        className="absolute top-1.5 right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-white/90 text-qora-strong shadow-sm"
                      >
                        <Lock
                          className="size-3"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Locked — Pro feature</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1.5 flex min-w-0 items-start justify-between gap-1.5 px-1 pb-0.5">
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-ink">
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
    </StudioPanel>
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
