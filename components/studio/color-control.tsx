"use client";

import { useState } from "react";
import { HexColorPicker } from "react-colorful";

import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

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
}

export function ColorControl({
  id,
  label,
  value,
  onChange,
}: ColorControlProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const normalizedValue = normalizeHex(value) ?? "#000000";
  const hexInputId = `${id}-hex`;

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
    <div className="grid min-w-0 gap-1.5">
      <Label
        htmlFor={hexInputId}
        className="truncate text-[11px] font-medium text-muted-foreground"
      >
        {label}
      </Label>
      <div className="flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-input bg-background px-1.5 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/15">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            id={id}
            aria-label={`Choose ${label.toLowerCase()} colour`}
            aria-expanded={open}
            className="size-6 shrink-0 rounded-md border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            style={{ backgroundColor: normalizedValue }}
          />
          <PopoverContent
            align="start"
            sideOffset={6}
            className="w-[232px] gap-2.5 rounded-xl border border-border bg-popover p-3 text-popover-foreground"
          >
            <p className="text-xs font-medium text-foreground">{label}</p>
            <HexColorPicker
              color={normalizedValue}
              onChange={onChange}
              style={{ width: "100%", height: 152 }}
              aria-label={`${label} saturation and brightness`}
            />
          </PopoverContent>
        </Popover>
        <input
          id={hexInputId}
          value={draft ?? normalizedValue.toUpperCase()}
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
          aria-invalid={draft !== null && !normalizeHex(draft) ? true : undefined}
          aria-label={`${label} hex colour`}
          spellCheck={false}
          maxLength={9}
          className="h-full min-w-0 flex-1 bg-transparent font-mono text-[11px] uppercase outline-none placeholder:text-muted-foreground"
        />
      </div>
    </div>
  );
}
