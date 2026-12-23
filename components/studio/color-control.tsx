"use client";

import { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { Pipette } from "lucide-react";

import { Label } from "@/components/ui/label";

function normalizeHex(value: string) {
  const hex = value.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return `#${Array.from(hex, (digit) => digit.repeat(2)).join("")}`;
  }
  return null;
}

type ColorEyeDropper = new () => { open(): Promise<{ sRGBHex: string }> };

interface ColorControlProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function ColorControl({
  id,
  label,
  value,
  onChange,
}: ColorControlProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [pickerError, setPickerError] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const normalizedValue = normalizeHex(value) ?? "#000000";

  useEffect(() => {
    if (!pickerOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setPickerOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPickerOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pickerOpen]);

  function applyHex() {
    if (draft !== null) {
      const hex = normalizeHex(draft);
      if (hex) {
        onChange(hex);
      }
    }
    setDraft(null);
  }

  async function sampleColor() {
    const EyeDropper = (window as Window & { EyeDropper?: ColorEyeDropper })
      .EyeDropper;
    setPickerError(false);
    if (!EyeDropper) {
      setPickerError(true);
      return;
    }
    try {
      const { sRGBHex } = await new EyeDropper().open();
      onChange(sRGBHex);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setPickerError(true);
      }
    }
  }

  return (
    <div ref={rootRef} className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <button
          id={id}
          type="button"
          onClick={() => setPickerOpen((open) => !open)}
          aria-expanded={pickerOpen}
          aria-controls={`${id}-picker`}
          aria-label={`Open ${label.toLowerCase()} color picker`}
          className="relative size-8 shrink-0 overflow-hidden rounded-xl border border-white/80 shadow-[inset_0_0_0_1px_rgba(25,10,60,0.08),0_4px_10px_-6px_rgba(25,10,60,0.35)] ring-1 ring-hairline transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-qora"
          style={{ backgroundColor: normalizedValue }}
        />
        <input
          aria-label={`${label} hex color`}
          aria-invalid={draft !== null && !normalizeHex(draft) ? true : undefined}
          value={draft ?? value}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={applyHex}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              applyHex();
            }
            if (event.key === "Escape") {
              setDraft(null);
            }
          }}
          spellCheck={false}
          maxLength={9}
          className="h-8 w-20 min-w-0 rounded-lg border border-hairline bg-white px-2 font-mono text-xs uppercase outline-none focus-visible:border-qora aria-invalid:border-destructive"
        />
        <button
          type="button"
          onClick={() => void sampleColor()}
          aria-label={`Sample ${label.toLowerCase()} from screen`}
          className="grid size-8 shrink-0 place-items-center rounded-lg border border-hairline bg-white text-qora-strong hover:bg-qora-soft focus-visible:ring-2 focus-visible:ring-qora"
        >
          <Pipette className="size-4" aria-hidden="true" />
        </button>
      </div>
      {pickerOpen ? (
        <div
          id={`${id}-picker`}
          role="dialog"
          aria-label={`${label} color picker`}
          className="grid gap-2 rounded-2xl border border-hairline bg-white/90 p-3 shadow-[0_16px_36px_-24px_rgba(56,22,120,0.55)]"
        >
          <HexColorPicker
            color={normalizedValue}
            onChange={onChange}
            style={{ width: "100%", height: 164 }}
            aria-label={`${label} saturation and brightness`}
          />
        </div>
      ) : null}
      {pickerError ? (
        <p role="status" className="text-xs text-muted-foreground">
          Screen sampling is unavailable. Use the color picker or hex field.
        </p>
      ) : null}
    </div>
  );
}
