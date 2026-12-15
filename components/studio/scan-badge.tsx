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
}

const STATUS_CONFIG = {
  passed: {
    label: "SCAN CHECK: PASSED",
    icon: CheckCircle2,
    pillClass:
      "border-emerald-700/40 bg-emerald-500/15 text-emerald-900 dark:border-emerald-400/40 dark:text-emerald-300",
    containerClass: "border-emerald-700/25 bg-emerald-500/5",
  },
  risky: {
    label: "SCAN CHECK: RISKY",
    icon: AlertTriangle,
    pillClass:
      "border-amber-700/40 bg-amber-400/25 text-amber-950 dark:border-amber-400/40 dark:text-amber-200",
    containerClass: "border-amber-700/30 bg-amber-500/10",
  },
  failed: {
    label: "SCAN CHECK: FAILED",
    icon: XCircle,
    pillClass:
      "border-destructive/40 bg-destructive/15 text-destructive",
    containerClass: "border-destructive/35 bg-destructive/5",
  },
} as const;

export function ScanBadge({ result, isChecking }: ScanBadgeProps) {
  const [expanded, setExpanded] = useState(false);

  if (!result && !isChecking) {
    return null;
  }

  const config = result ? STATUS_CONFIG[result.status] : null;
  const StatusIcon = config ? config.icon : Loader2;

  return (
    <div
      className={cn(
        "rounded-lg border p-3 text-xs transition-colors",
        config ? config.containerClass : "border-border bg-muted/40",
      )}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide",
              config
                ? config.pillClass
                : "border-border bg-background text-muted-foreground",
            )}
          >
            <StatusIcon
              className={cn("size-3.5", !config && "animate-spin")}
              aria-hidden="true"
            />
            {isChecking
              ? "CHECKING SCANABILITY…"
              : (config?.label ?? "CHECKING…")}
          </span>

          {result ? (
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {result.contrastRatio}:1 contrast
            </span>
          ) : null}
        </div>

        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            expanded && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {result && result.notes.length > 0 ? (
        <ul className="mt-2 grid gap-1 text-xs leading-relaxed text-foreground/90">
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
        <div className="mt-3 grid gap-1.5 border-t border-border/70 pt-2.5">
          {result.tests.map((test) => (
            <div
              key={test.name}
              className="flex items-center justify-between gap-2 font-mono text-[11px]"
            >
              <span className="text-muted-foreground">{test.name}</span>
              <span
                className={
                  test.ok
                    ? "font-medium text-emerald-700 dark:text-emerald-400"
                    : "font-medium text-destructive"
                }
              >
                {test.ok ? "PASS" : "FAIL"}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <p className="mt-2 text-[11px] text-muted-foreground">
        {result?.status === "passed"
          ? "Passed our check. Always test a printed copy with your phone."
          : "Automated browser check — always test a printed copy with your phone."}
      </p>
    </div>
  );
}
