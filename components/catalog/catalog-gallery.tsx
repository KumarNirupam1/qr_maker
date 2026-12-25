"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { LazyCatalogPreview } from "@/components/catalog/lazy-catalog-preview";
import { qoraButtonClass } from "@/components/ui/qora-button";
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
      : templates.filter((template) => template.useCase === activeUseCase);
  const activeLabel =
    filterOptions.find((option) => option.id === activeUseCase)?.label ??
    "All templates";

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-2">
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
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30 sm:text-sm",
                  isActive
                    ? "border-qora bg-qora-soft text-qora-strong"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/25 hover:text-foreground",
                )}
              >
                {option.label}
                <span className="font-mono text-[10px] tabular-nums">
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

      {filteredTemplates.length === 0 ? (
        <div className="rounded-xl border border-border bg-background p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No templates in this category yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <article
              key={template.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-background transition-colors hover:border-foreground/25"
            >
              <div
                className="flex aspect-square items-center justify-center overflow-hidden border-b border-border p-5 sm:p-6"
                style={{ backgroundColor: template.previewBackground }}
              >
                <LazyCatalogPreview
                  settings={template.previewSettings}
                  ariaLabel={`${template.name} QR code preview using the ${template.payloadLabel} payload`}
                  className="h-full w-full"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase",
                      template.priority
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {template.badge}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground uppercase">
                    {template.layoutLabel}
                  </span>
                  <span className="ml-auto rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground uppercase">
                    {template.payloadLabel}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-semibold tracking-[-0.015em] text-foreground">
                  {template.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {template.description}
                </p>
                <p className="mt-3 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                  {template.note}
                </p>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                  <Link
                    href={template.href}
                    className={qoraButtonClass({
                      size: "sm",
                    })}
                  >
                    Use template
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={template.useCaseHref}
                    className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
                  >
                    Read the guide
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
