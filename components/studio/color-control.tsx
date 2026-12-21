"use client";

import { Label } from "@/components/ui/label";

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
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <span className="relative size-8 shrink-0 overflow-hidden rounded-xl border border-white/80 shadow-[inset_0_0_0_1px_rgba(25,10,60,0.08),0_4px_10px_-6px_rgba(25,10,60,0.35)] ring-1 ring-hairline transition-transform focus-within:scale-105">
          <span
            aria-hidden="true"
            className="absolute inset-0"
            style={{ backgroundColor: value }}
          />
          <input
            id={id}
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </span>
        <span className="rounded-lg border border-hairline bg-white/60 px-2 py-1 font-mono text-[11px] text-muted-foreground uppercase">
          {value}
        </span>
      </div>
    </div>
  );
}
