"use client";

import { ColorControl } from "@/components/studio/color-control";
import { StudioPanel } from "@/components/studio/studio-panel";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FRAME_KIND_OPTIONS } from "@/lib/frame-kinds";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@/lib/utils";
import type { FrameOptions } from "@/types";

const DEFAULT_FRAME_LABEL = "Scan me";
const FALLBACK_COLOR = "#141414";
const SEGMENT_CLASS =
  "h-8 rounded-xl border-0 bg-transparent text-xs font-medium text-muted-foreground shadow-none data-[state=on]:bg-white data-[state=on]:text-ink data-[state=on]:shadow-[0_2px_10px_-2px_rgba(56,22,120,0.22)]";

export function FramePicker() {
  const frame = useStudioStore((state) => state.settings.frame);
  const fill = useStudioStore((state) => state.settings.fill);
  const updateSettings = useStudioStore((state) => state.updateSettings);

  const labelColor = frame.labelColor ?? fill.colors[0] ?? FALLBACK_COLOR;

  function setFrameKind(kind: FrameOptions["kind"]) {
    if (kind === frame.kind) {
      return;
    }

    if (kind === "none") {
      updateSettings({ frame: { ...frame, kind } });
      return;
    }

    const existingLabel = frame.label?.trim();
    updateSettings({
      frame: {
        ...frame,
        kind,
        label: existingLabel || DEFAULT_FRAME_LABEL,
      },
    });
  }

  return (
    <StudioPanel
      step="04"
      title="Frame"
      description="Add a print border, card, table tent, or label outside the quiet zone."
      footer={
        frame.kind === "none"
          ? "No frame keeps the quiet zone tight."
          : "The 4-module quiet zone is preserved inside every frame."
      }
    >
      <div className="grid gap-4">
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Frame style
          </legend>
          <ToggleGroup
            value={[frame.kind]}
            onValueChange={(value) => {
              const kind = value[0] as FrameOptions["kind"] | undefined;
              if (kind) {
                setFrameKind(kind);
              }
            }}
            variant="outline"
            spacing={0}
            className="grid w-full grid-cols-2 gap-1 rounded-2xl bg-qora-soft/55 p-1 sm:grid-cols-3"
          >
            {FRAME_KIND_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className={cn("w-full whitespace-nowrap", SEGMENT_CLASS)}
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </fieldset>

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
                placeholder="Scan for menu"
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
      </div>
    </StudioPanel>
  );
}
