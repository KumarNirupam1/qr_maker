import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CreateStudio } from "@/components/studio/create-studio";
import { StudioLoading } from "@/components/studio/studio-loading";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import {
  buildPublicStylePresets,
  buildStudioSettingsFromDefinition,
  findPublicDefinitionForUseCase,
} from "@/lib/admin/catalog-public-merge";
import {
  CATALOG_USE_CASES,
  getPrimaryTemplateForUseCase,
  requireUseCase,
  resolveTemplateSettings,
  type UseCaseId,
} from "@/lib/catalog";

export function buildUseCaseMetadata(useCaseId: UseCaseId): Metadata {
  const useCase = requireUseCase(useCaseId);

  return {
    title: useCase.metaTitle,
    description: useCase.metaDescription,
  };
}

interface UseCasePageProps {
  useCaseId: UseCaseId;
}

async function UseCaseMain({ useCaseId }: UseCasePageProps) {
  const useCase = requireUseCase(useCaseId);
  const template = getPrimaryTemplateForUseCase(useCaseId);
  const rows = await getPublicCatalogRows();
  const managed = findPublicDefinitionForUseCase(rows, useCaseId, template.id);
  const settings = managed
    ? buildStudioSettingsFromDefinition(managed)
    : resolveTemplateSettings(template);
  const presets = buildPublicStylePresets(rows);
  const note = managed ? managed.note : template.note;
  const otherUseCases = CATALOG_USE_CASES.filter(
    (candidate) => candidate.id !== useCaseId,
  );

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        <Link
          href="/gallery"
          className="rounded-sm transition-colors outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Design catalog
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-foreground">
          {useCase.name}
        </span>
      </nav>

      <div className="mb-8 max-w-3xl lg:mb-10">
        <p className="mb-3 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          Use-case template · Scan-checked
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {useCase.heading}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {useCase.intro}
        </p>
      </div>

      <CreateStudio
        key={useCase.id}
        initialSettings={settings}
        presets={presets}
      />

      <section className="mt-12" aria-labelledby="use-case-tips-heading">
        <h2
          id="use-case-tips-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          Printing and placement tips
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {useCase.tips.map((tip, index) => (
            <article
              key={tip.title}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <span className="mb-3 inline-flex size-7 items-center justify-center rounded-full bg-accent/12 font-mono text-xs font-medium text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-base font-semibold tracking-tight">
                {tip.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {tip.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-3xl border border-border bg-card/70 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Template note
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {note}
            </p>
          </div>
          <Link
            href="/gallery"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Browse all templates
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 border-t border-border/70 pt-5">
          <p className="text-sm font-medium">More use cases</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {otherUseCases.map((other) => (
              <li key={other.id}>
                <Link
                  href={other.path}
                  className="inline-flex rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {other.filterLabel}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export function UseCasePage({ useCaseId }: UseCasePageProps) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <StudioLoading label="Loading template studio…" />
          </main>
        }
      >
        <UseCaseMain useCaseId={useCaseId} />
      </Suspense>

      <SiteFooter />
    </div>
  );
}
