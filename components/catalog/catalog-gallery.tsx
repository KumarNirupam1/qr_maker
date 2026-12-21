"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { qoraButtonClass } from "@/components/ui/qora-button";

import { LazyCatalogPreview } from "@/components/catalog/lazy-catalog-preview";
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
    <div className="grid gap-7">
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
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-qora/25 sm:text-sm",
                  isActive
                    ? "border-qora/40 bg-qora-soft text-qora-strong shadow-[0_8px_18px_-14px_rgba(56,22,120,0.5)]"
                    : "border-white/80 bg-white/60 text-muted-foreground backdrop-blur hover:bg-white hover:text-ink",
                )}
              >
                {option.label}
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    isActive
                      ? "text-qora/70"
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

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTemplates.map((template) => (
          <article
            key={template.id}
            className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/60 shadow-[0_24px_60px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-qora/25 hover:bg-white/80 hover:shadow-[0_30px_70px_-42px_rgba(48,22,120,0.5)]"
          >
            <div
              className="relative flex aspect-[4/3] items-center justify-center overflow-hidden p-5 sm:p-6"
              style={{
                backgroundColor: template.previewBackground,
                backgroundImage:
                  "radial-gradient(circle, rgba(56, 22, 120, 0.10) 0.8px, transparent 1.2px)",
                backgroundSize: "7px 7px",
              }}
            >
              <LazyCatalogPreview
                settings={template.previewSettings}
                ariaLabel={`${template.name} QR code preview using the ${template.payloadLabel} payload`}
                className="relative h-full w-full max-h-[220px] max-w-[250px] drop-shadow-[0_18px_30px_-22px_rgba(35,15,95,0.45)] transition-transform duration-300 group-hover:scale-[1.035]"
              />
            </div>

            <div className="flex flex-1 flex-col gap-3 border-t border-white/80 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.1em] uppercase",
                    template.priority
                      ? "bg-ink text-white"
                      : "bg-qora-soft text-qora-strong",
                  )}
                >
                  {template.badge}
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                  {template.layoutLabel}
                </span>
                <span className="ml-auto rounded-full border border-hairline bg-white/60 px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                  {template.payloadLabel}
                </span>
              </div>

              <h2 className="font-display text-xl font-semibold tracking-[-0.035em] text-ink">
                {template.name}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {template.description}
              </p>

              <p className="rounded-xl border border-hairline bg-white/55 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                {template.note}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
                <Link
                  href={template.href}
                  className={qoraButtonClass({
                    size: "sm",
                    className: "h-9",
                  })}
                >
                  Use template
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={template.useCaseHref}
                  className="rounded-full px-2 py-1 text-xs font-medium text-qora-strong transition-colors outline-none hover:bg-qora-soft hover:text-qora-deep focus-visible:ring-3 focus-visible:ring-qora/25"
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
