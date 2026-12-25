import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CreateStudio } from "@/components/studio/create-studio";
import { StudioLoading } from "@/components/studio/studio-loading";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import {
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
import { getDodoServerConfig } from "@/lib/dodo/config";
import { isDodoProductMapConfigured } from "@/lib/dodo/product-map";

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
  await connection();
  const useCase = requireUseCase(useCaseId);
  const template = getPrimaryTemplateForUseCase(useCaseId);
  const rows = await getPublicCatalogRows();
  const managed = findPublicDefinitionForUseCase(rows, useCaseId, template.id);
  const settings = managed
    ? buildStudioSettingsFromDefinition(managed)
    : resolveTemplateSettings(template);
  const dodoConfig = getDodoServerConfig();
  const checkoutEnabled = Boolean(
    dodoConfig?.webhookKey && isDodoProductMapConfigured(),
  );
  const note = managed ? managed.note : template.note;
  const otherUseCases = CATALOG_USE_CASES.filter(
    (candidate) => candidate.id !== useCaseId,
  );

  return (
    <main className="mx-auto w-full max-w-[84rem] flex-1 px-4 pt-8 pb-16 sm:px-6 lg:px-8 lg:pt-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link
          href="/gallery"
          className="rounded-md px-1.5 py-1 font-medium transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          Gallery
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="rounded-md bg-qora-soft px-1.5 py-1 font-medium text-qora-strong"
        >
          {useCase.name}
        </span>
      </nav>

      <div className="mb-6 max-w-3xl lg:mb-8">
        <h1 className="text-3xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-foreground sm:text-4xl">
          {useCase.heading}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          {useCase.intro}
        </p>
      </div>

      <CreateStudio
        key={useCase.id}
        initialSettings={settings}
        checkoutEnabled={checkoutEnabled}
      />

      <section className="mt-14" aria-labelledby="use-case-tips-heading">
        <div className="mb-5">
          <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Before you print
          </p>
          <h2
            id="use-case-tips-heading"
            className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl"
          >
            Printing and placement tips
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {useCase.tips.map((tip, index) => (
            <article
              key={tip.title}
              className="rounded-xl border border-border bg-background p-5"
            >
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-muted font-mono text-[10px] font-medium text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-base font-semibold tracking-[-0.015em] text-foreground">
                {tip.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {tip.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-border bg-background p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Template note
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {note}
            </p>
          </div>
          <Link
            href="/gallery"
            className={qoraButtonClass({
              variant: "secondary",
              size: "sm",
              className: "shrink-0 self-start",
            })}
          >
            Browse all templates
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 border-t border-border pt-5">
          <p className="text-sm font-medium text-foreground">More use cases</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {otherUseCases.map((other) => (
              <li key={other.id}>
                <Link
                  href={other.path}
                  className="inline-flex rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:border-foreground/25 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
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
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader />

      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-[84rem] flex-1 px-4 pt-8 pb-16 sm:px-6 lg:px-8 lg:pt-10">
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
