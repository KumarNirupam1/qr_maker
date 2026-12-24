"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  XCircle,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { ScanResult } from "@/types";

interface ScanBadgeProps {
  result: ScanResult | null;
  isChecking: boolean;
  showIdle?: boolean;
}

const STATUS_CONFIG = {
  passed: {
    label: "ScanCheck passed",
    icon: CheckCircle2,
    pillClass: "bg-[#0f9d76] text-white",
    containerClass: "border-emerald-600/15 bg-emerald-50/75",
  },
  risky: {
    label: "ScanCheck risky",
    icon: AlertTriangle,
    pillClass: "bg-amber-400 text-[#2a1a00]",
    containerClass: "border-amber-600/20 bg-amber-50/80",
  },
  failed: {
    label: "ScanCheck failed",
    icon: XCircle,
    pillClass: "bg-[#d43c55] text-white",
    containerClass: "border-red-500/20 bg-red-50/80",
  },
} as const;

export function ScanBadge({
  result,
  isChecking,
  showIdle = false,
}: ScanBadgeProps) {
  const [expanded, setExpanded] = useState(false);

  if (!result && !isChecking) {
    if (!showIdle) {
      return null;
    }

    return (
      <div className="rounded-2xl border border-hairline bg-white/65 p-3.5 text-xs">
        <span className="font-mono text-[10px] font-semibold tracking-[0.04em] text-muted-foreground uppercase">
          Not checked yet
        </span>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Finish customising, then click Check QR to run the four-scale browser
          scan test.
        </p>
      </div>
    );
  }

  const config = result ? STATUS_CONFIG[result.status] : null;
  const StatusIcon = config ? config.icon : Loader2;

  return (
    <div
      aria-live="polite"
      className={cn(
        "rounded-2xl border p-3.5 text-xs transition-colors",
        config ? config.containerClass : "border-hairline bg-white/65",
      )}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-qora/25"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.04em] uppercase",
              config ? config.pillClass : "bg-qora-soft text-qora-strong",
            )}
          >
            <StatusIcon
              className={cn("size-3.5", !config && "animate-spin")}
              aria-hidden="true"
            />
            {isChecking && !result
              ? "Checking ScanCheck…"
              : (config?.label ?? "Checking…")}
          </span>

          {result ? (
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {result.contrastRatio}:1 contrast
            </span>
          ) : null}
        </div>

        {result ? (
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              expanded && "rotate-180",
            )}
            aria-hidden="true"
          />
        ) : null}
      </button>

      {result && result.notes.length > 0 ? (
        <ul className="mt-2 grid gap-1 text-[11px] leading-relaxed text-foreground/85">
          {result.notes.map((note) => (
            <li key={note} className="flex items-start gap-1.5">
              <span aria-hidden="true" className="text-muted-foreground">
                •
              </span>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {expanded && result ? (
        <div className="mt-3 grid gap-1.5 border-t border-black/8 pt-3">
          {result.tests.map((test) => (
            <div
              key={test.name}
              className="flex items-center justify-between gap-2 font-mono text-[10px]"
            >
              <span className="text-muted-foreground">{test.name}</span>
              <span
                className={
                  test.ok
                    ? "font-semibold text-[#0b7d5e]"
                    : "font-semibold text-destructive"
                }
              >
                {test.ok ? "PASS" : "FAIL"}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
        {result?.status === "passed"
          ? "Automated browser check. Always test a printed copy with your phone."
          : "Always test a printed copy with your phone before a full print run."}
      </p>
    </div>
  );
}
