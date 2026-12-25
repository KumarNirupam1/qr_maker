"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { LazyCatalogPreview } from "@/components/catalog/lazy-catalog-preview";
import type { CatalogCardModel } from "@/lib/catalog";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@/lib/utils";

interface ExampleGalleryProps {
  examples: CatalogCardModel[];
}

export function ExampleGallery({ examples }: ExampleGalleryProps) {
  const replaceSettings = useStudioStore((state) => state.replaceSettings);
  const [activeId, setActiveId] = useState<string | null>(null);

  function loadExample(example: CatalogCardModel) {
    const url = new URL(window.location.href);
    url.searchParams.set("template", example.id);
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
    replaceSettings({ ...example.previewSettings, size: 1024 });
    setActiveId(example.id);
    window.requestAnimationFrame(() => {
      document
        .getElementById("studio")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {examples.map((example) => {
        const active = activeId === example.id;
        return (
          <button
            key={example.id}
            type="button"
            onClick={() => loadExample(example)}
            aria-label={`Load the ${example.name} example into the studio`}
            className={cn(
              "group flex min-w-0 flex-col overflow-hidden rounded-xl border bg-background text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
              active
                ? "border-qora ring-1 ring-qora"
                : "border-border hover:border-foreground/25",
            )}
          >
            <div
              className="flex aspect-square w-full items-center justify-center overflow-hidden border-b border-border p-5"
              style={{ backgroundColor: example.previewBackground }}
            >
              <LazyCatalogPreview
                settings={example.previewSettings}
                ariaLabel={`${example.name} QR code example`}
                className="h-full w-full"
              />
            </div>
            <div className="flex flex-1 flex-col p-4">
              <span className="font-mono text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {example.useCaseLabel}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-foreground">
                {example.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {example.description}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-foreground">
                Load into studio
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
