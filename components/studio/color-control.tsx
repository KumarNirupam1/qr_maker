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
        <span className="relative size-8 shrink-0 overflow-hidden rounded-md border border-input">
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
        <span className="font-mono text-xs text-muted-foreground uppercase">
          {value}
        </span>
      </div>
    </div>
  );
}
