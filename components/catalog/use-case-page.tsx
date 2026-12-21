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
import { getDodoServerConfig } from "@/lib/dodo/config";
import { isDodoProductMapConfigured } from "@/lib/dodo/product-map";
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
  await connection();
  const useCase = requireUseCase(useCaseId);
  const template = getPrimaryTemplateForUseCase(useCaseId);
  const rows = await getPublicCatalogRows();
  const managed = findPublicDefinitionForUseCase(rows, useCaseId, template.id);
  const settings = managed
    ? buildStudioSettingsFromDefinition(managed)
    : resolveTemplateSettings(template);
  const presets = buildPublicStylePresets(rows);
  const dodoConfig = getDodoServerConfig();
  const checkoutEnabled = Boolean(
    dodoConfig?.webhookKey && isDodoProductMapConfigured(),
  );
  const note = managed ? managed.note : template.note;
  const otherUseCases = CATALOG_USE_CASES.filter(
    (candidate) => candidate.id !== useCaseId,
  );

  return (
    <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pt-32 lg:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] bg-[radial-gradient(ellipse_at_16%_0%,rgba(109,74,255,0.13),transparent_52%),radial-gradient(ellipse_at_84%_8%,rgba(155,216,255,0.28),transparent_50%)]"
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-7 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link
          href="/gallery"
          className="rounded-full border border-white/80 bg-white/60 px-3 py-1.5 font-medium backdrop-blur transition-colors outline-none hover:bg-white hover:text-ink focus-visible:ring-3 focus-visible:ring-qora/25"
        >
          Design catalog
        </Link>
        <span aria-hidden="true" className="text-muted-foreground/50">
          /
        </span>
        <span
          aria-current="page"
          className="rounded-full bg-qora-soft px-3 py-1.5 font-medium text-qora-strong"
        >
          {useCase.name}
        </span>
      </nav>

      <div className="mb-8 max-w-3xl lg:mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/65 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-qora-strong uppercase shadow-[0_8px_20px_-14px_rgba(56,22,120,0.5)] backdrop-blur">
          Use-case template · Scan-checked
        </span>
        <h1 className="mt-4 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.055em] text-balance text-ink sm:text-5xl">
          {useCase.heading}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {useCase.intro}
        </p>
      </div>

      <CreateStudio
        key={useCase.id}
        initialSettings={settings}
        presets={presets}
        checkoutEnabled={checkoutEnabled}
      />

      <section className="mt-14" aria-labelledby="use-case-tips-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase">
              Before you print
            </p>
            <h2
              id="use-case-tips-heading"
              className="mt-1.5 font-display text-3xl font-semibold tracking-[-0.045em] text-ink"
            >
              Printing and placement tips
            </h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {useCase.tips.map((tip, index) => (
            <article
              key={tip.title}
              className="rounded-[1.75rem] border border-white/80 bg-white/60 p-5 shadow-[0_24px_60px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl"
            >
              <span className="mb-4 inline-flex size-8 items-center justify-center rounded-full bg-qora-soft font-mono text-[10px] font-semibold text-qora-strong">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-lg font-semibold tracking-[-0.03em] text-ink">
                {tip.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {tip.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-[1.75rem] border border-white/80 bg-white/60 p-5 shadow-[0_24px_60px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-qora-strong uppercase">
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
              className: "shrink-0",
            })}
          >
            Browse all templates
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 border-t border-white/80 pt-5">
          <p className="text-sm font-medium text-ink">More use cases</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {otherUseCases.map((other) => (
              <li key={other.id}>
                <Link
                  href={other.path}
                  className="inline-flex rounded-full border border-white/80 bg-white/60 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur transition-colors outline-none hover:bg-white hover:text-ink focus-visible:ring-3 focus-visible:ring-qora/25"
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
    <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
      <SiteHeader />

      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pt-32 lg:pb-20">
            <StudioLoading label="Loading template studio…" />
          </main>
        }
      >
        <UseCaseMain useCaseId={useCaseId} />
      </Suspense>

      <SiteFooter withArt />
    </div>
  );
}
