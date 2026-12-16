"use client";

import { ColorControl } from "@/components/studio/color-control";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { FRAME_KIND_OPTIONS } from "@/lib/frame-kinds";
import { useStudioStore } from "@/lib/studio-store";
import type { FrameOptions } from "@/types";

const DEFAULT_FRAME_LABEL = "Scan me";
const FALLBACK_COLOR = "#141414";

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
    <Card>
      <CardHeader>
        <CardTitle>Frame</CardTitle>
        <CardDescription>
          Add a print border, card, table tent, or sticker label outside the
          4-module quiet zone.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-xs font-medium text-muted-foreground">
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
            className="grid w-full grid-cols-2 sm:grid-cols-3"
          >
            {FRAME_KIND_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="w-full whitespace-nowrap"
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
                className="text-xs text-muted-foreground"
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
                className="h-9 px-3"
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
      </CardContent>
    </Card>
  );
}
