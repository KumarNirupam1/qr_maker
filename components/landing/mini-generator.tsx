import { Suspense } from "react";

import { LazyMiniWorkbench } from "@/components/landing/lazy-mini-workbench";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import { buildPublicStylePresets } from "@/lib/admin/catalog-public-merge";

async function MiniWorkbenchWithPresets() {
  const rows = await getPublicCatalogRows();
  return <LazyMiniWorkbench presets={buildPublicStylePresets(rows)} />;
}

function MiniWorkbenchLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading live studio…"
      role="status"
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

export function MiniGenerator() {
  return (
    <section
      id="try"
      className="scroll-mt-20 border-y border-border/70 bg-card/40"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            Live mini studio
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            A real QR, before you commit to anything.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Type a link, pick a texture, and watch the same scan check the full
            studio uses run right here. No account. Nothing leaves your browser.
          </p>
        </div>

        <div className="mt-8">
          <Suspense fallback={<MiniWorkbenchLoading />}>
            <MiniWorkbenchWithPresets />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
