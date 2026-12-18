"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import type { StylePreset } from "@/lib/presets";

const MiniGeneratorWorkbench = dynamic(
  () =>
    import("@/components/landing/mini-generator-workbench").then(
      (module) => module.MiniGeneratorWorkbench,
    ),
  {
    ssr: false,
    loading: () => <WorkbenchPlaceholder />,
  },
);

interface LazyMiniWorkbenchProps {
  presets?: readonly StylePreset[];
}

export function LazyMiniWorkbench({ presets }: LazyMiniWorkbenchProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setShouldLoad(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} aria-busy={!shouldLoad ? true : undefined}>
      {shouldLoad ? (
        <MiniGeneratorWorkbench presets={presets} />
      ) : (
        <WorkbenchPlaceholder />
      )}
    </div>
  );
}

function WorkbenchPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-5 rounded-[28px] border border-border bg-background/85 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:p-6"
    >
      <div className="min-h-[360px] rounded-2xl border border-border bg-card/60 p-5 sm:p-6">
        <div className="h-4 w-28 rounded-full bg-muted motion-safe:animate-pulse" />
        <div className="mt-4 h-12 w-full rounded-full bg-muted/70 motion-safe:animate-pulse" />
        <div className="mt-6 flex gap-2">
          <div className="h-9 w-32 rounded-full bg-muted/70 motion-safe:animate-pulse" />
          <div className="h-9 w-32 rounded-full bg-muted/70 motion-safe:animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="h-3 w-24 rounded-full bg-muted motion-safe:animate-pulse" />
        <div className="mt-3 aspect-square w-full rounded-xl bg-muted/60 motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
