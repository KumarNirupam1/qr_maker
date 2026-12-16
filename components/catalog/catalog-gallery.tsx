"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { LazyCatalogPreview } from "@/components/catalog/lazy-catalog-preview";
import { Badge } from "@/components/ui/badge";
import type { CatalogCardModel, UseCaseId } from "@/lib/catalog";
import { cn } from "@/lib/utils";

interface CatalogGalleryProps {
  templates: CatalogCardModel[];
  useCases: { id: UseCaseId; label: string }[];
}

type CatalogFilter = UseCaseId | "all";

export function CatalogGallery({
  templates,
  useCases,
}: CatalogGalleryProps) {
  const [activeUseCase, setActiveUseCase] = useState<CatalogFilter>("all");

  const filterOptions = useMemo(
    () => [
      { id: "all" as const, label: "All templates", count: templates.length },
      ...useCases.map((useCase) => ({
        id: useCase.id,
        label: useCase.label,
        count: templates.filter(
          (template) => template.useCase === useCase.id,
        ).length,
      })),
    ],
    [templates, useCases],
  );

  const filteredTemplates =
    activeUseCase === "all"
      ? templates
      : templates.filter(
          (template) => template.useCase === activeUseCase,
        );
  const activeLabel =
    filterOptions.find((option) => option.id === activeUseCase)?.label ??
    "All templates";

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-3">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter templates by use case"
        >
          {filterOptions.map((option) => {
            const isActive = activeUseCase === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveUseCase(option.id)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {option.label}
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    isActive
                      ? "text-primary-foreground/75"
                      : "text-muted-foreground",
                  )}
                >
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          Showing {filteredTemplates.length} template
          {filteredTemplates.length === 1 ? "" : "s"} in {activeLabel}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTemplates.map((template) => (
          <article
            key={template.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card"
          >
            <div
              className="relative flex aspect-[4/3] items-center justify-center overflow-hidden p-5 sm:p-6"
              style={{
                backgroundColor: template.previewBackground,
                backgroundImage:
                  "radial-gradient(circle, rgba(20, 20, 20, 0.10) 0.8px, transparent 1.2px)",
                backgroundSize: "7px 7px",
              }}
            >
              <LazyCatalogPreview
                settings={template.previewSettings}
                ariaLabel={`${template.name} QR code preview using the ${template.payloadLabel} payload`}
                className="relative h-full w-full max-h-[220px] max-w-[250px]"
              />
            </div>

            <div className="flex flex-1 flex-col gap-3 border-t border-border/80 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={template.priority ? "default" : "secondary"}
                >
                  {template.badge}
                </Badge>
                <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  {template.layoutLabel}
                </span>
                <span className="ml-auto rounded-full border border-border/70 px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                  {template.payloadLabel}
                </span>
              </div>

              <h2 className="text-lg font-semibold tracking-tight">
                {template.name}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {template.description}
              </p>

              <p className="rounded-xl border border-border/70 bg-muted/45 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                {template.note}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
                <Link
                  href={template.href}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Use this template
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={template.useCaseHref}
                  className="rounded-sm text-xs font-medium text-accent transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Read the guide
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
