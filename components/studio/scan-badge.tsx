"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  XCircle,
} from "lucide-react";

import { CatMascot } from "@/components/brand/cat-mascot";
import { cn } from "@/lib/utils";
import type { ScanResult } from "@/types";

interface ScanBadgeProps {
  result: ScanResult | null;
  isChecking: boolean;
  checkingLabel?: string;
  showIdle?: boolean;
}

const STATUS_CONFIG = {
  passed: {
    label: "ScanCheck passed",
    icon: CheckCircle2,
    pillClass: "bg-success text-white",
    containerClass: "border-success/20 bg-[#f4fbf8]",
  },
  risky: {
    label: "ScanCheck risky",
    icon: AlertTriangle,
    pillClass: "bg-amber-400 text-[#2a1a00]",
    containerClass: "border-amber-600/20 bg-amber-50",
  },
  failed: {
    label: "ScanCheck failed",
    icon: XCircle,
    pillClass: "bg-destructive text-white",
    containerClass: "border-destructive/20 bg-red-50",
  },
} as const;

export function ScanBadge({
  result,
  isChecking,
  checkingLabel,
  showIdle = false,
}: ScanBadgeProps) {
  if (!result && !isChecking) {
    if (!showIdle) {
      return null;
    }

    return (
      <div className="rounded-lg border border-border bg-background p-3">
        <p className="text-xs font-medium text-foreground">
          ScanCheck runs on download
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Every download is tested automatically before the file is saved.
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
        "rounded-lg border p-3",
        config ? config.containerClass : "border-border bg-background",
      )}
    >
      <div className="flex items-center gap-2">
        {result?.status === "passed" || result?.status === "failed" ? (
          <CatMascot
            variant={result.status === "passed" ? "happy" : "sad"}
            className="size-9 shrink-0"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase",
                config ? config.pillClass : "bg-muted text-muted-foreground",
              )}
            >
              <StatusIcon
                className={cn("size-3.5", !config && "animate-spin")}
                aria-hidden="true"
              />
              {isChecking && !result
                ? (checkingLabel ?? "Running ScanCheck…")
                : (config?.label ?? "Running ScanCheck…")}
            </span>
            {result ? (
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {result.contrastRatio}:1 contrast
              </span>
            ) : null}
            {result ? (
              <details className="group relative ml-auto">
                <summary className="flex cursor-pointer list-none items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground outline-none hover:bg-background/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 [&::-webkit-details-marker]:hidden">
                  Details
                  <ChevronDown
                    className="size-3.5 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="absolute right-0 z-20 mt-1.5 w-56 rounded-lg border border-border bg-popover p-2.5">
                  <div className="grid gap-1.5">
                    {result.tests.map((test) => (
                      <div
                        key={test.name}
                        className="flex items-center justify-between gap-2 font-mono text-[10px]"
                      >
                        <span className="text-muted-foreground">
                          {test.name}
                        </span>
                        <span
                          className={
                            test.ok
                              ? "font-semibold text-success"
                              : "font-semibold text-destructive"
                          }
                        >
                          {test.ok ? "PASS" : "FAIL"}
                        </span>
                      </div>
                    ))}
                  </div>
                  {result.notes.length > 0 ? (
                    <ul className="mt-2 grid gap-1 border-t border-border pt-2 text-[11px] leading-relaxed text-muted-foreground">
                      {result.notes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </details>
            ) : null}
          </div>
        </div>
      </div>

      {result ? (
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {result.status === "passed"
            ? "Automated browser check. Always test a printed copy with your phone."
            : "Adjust the design and try again."}
        </p>
      ) : null}
    </div>
  );
}
