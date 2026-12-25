"use client";

import { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";

import { Label } from "@/components/ui/label";

function normalizeHex(value: string) {
  const hex = value.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return `#${Array.from(hex, (digit) => digit.repeat(2)).join("")}`;
  }
  return null;
}

interface ColorControlProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  pickerOpen?: boolean;
  onPickerOpenChange?: (open: boolean) => void;
  showPicker?: boolean;
}

export function ColorControl({
  id,
  label,
  value,
  onChange,
  pickerOpen,
  onPickerOpenChange,
  showPicker = true,
}: ColorControlProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [internalPickerOpen, setInternalPickerOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const normalizedValue = normalizeHex(value) ?? "#000000";
  const open = pickerOpen ?? internalPickerOpen;

  function setOpen(next: boolean) {
    if (pickerOpen === undefined) {
      setInternalPickerOpen(next);
    }
    onPickerOpenChange?.(next);
  }

  useEffect(() => {
    if (!open || !showPicker) {
      return;
    }

    const close = () => {
      if (pickerOpen === undefined) {
        setInternalPickerOpen(false);
      }
      onPickerOpenChange?.(false);
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, pickerOpen, showPicker, onPickerOpenChange]);

  function applyHex() {
    if (draft !== null) {
      const hex = normalizeHex(draft);
      if (hex) {
        onChange(hex);
      }
    }
    setDraft(null);
  }

  return (
    <div ref={rootRef} className="grid gap-1.5">
      <div className="flex h-10 items-center gap-1.5 rounded-xl border border-hairline bg-white/70 px-2 transition-colors focus-within:border-qora">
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
          className="h-full min-w-0 flex-1 bg-transparent font-mono text-[11px] uppercase outline-none placeholder:text-muted-foreground"
        />
        <button
          id={id}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={`${id}-picker`}
          aria-label={`Choose ${label.toLowerCase()} color`}
          className="size-6 shrink-0 rounded-md border border-white/80 shadow-[inset_0_0_0_1px_rgba(25,10,60,0.08),0_2px_6px_-3px_rgba(25,10,60,0.35)] ring-1 ring-hairline transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-qora"
          style={{ backgroundColor: normalizedValue }}
        />
      </div>
      <Label htmlFor={id} className="text-[11px] text-muted-foreground">
        {label}
      </Label>
      {showPicker && open ? (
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
    </div>
  );
}
