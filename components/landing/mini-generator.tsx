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
      className="glass grid gap-4 rounded-[2.1rem] p-3 sm:p-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
    >
      <div className="min-h-[360px] rounded-[1.6rem] border border-white/85 bg-white/65 p-5 sm:p-7">
        <div className="h-4 w-28 rounded-full bg-qora-soft motion-safe:animate-pulse" />
        <div className="mt-4 h-5 w-48 rounded-full bg-qora-soft/80 motion-safe:animate-pulse" />
        <div className="mt-6 h-12 w-full rounded-full bg-qora-soft/70 motion-safe:animate-pulse" />
        <div className="mt-5 flex gap-2">
          <div className="h-10 w-28 rounded-full bg-qora-soft/70 motion-safe:animate-pulse" />
          <div className="h-10 w-28 rounded-full bg-qora-soft/70 motion-safe:animate-pulse" />
          <div className="h-10 w-28 rounded-full bg-qora-soft/70 motion-safe:animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col rounded-[1.6rem] border border-white/85 bg-white/70 p-4 sm:p-5">
        <div className="h-3 w-24 rounded-full bg-qora-soft motion-safe:animate-pulse" />
        <div className="mt-3 aspect-square w-full rounded-[1.3rem] bg-qora-soft/60 motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

export function MiniGenerator() {
  return (
    <section id="try" className="relative scroll-mt-24 overflow-hidden py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[34rem] w-[56rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(155,216,255,0.28),rgba(246,182,221,0.18)_42%,transparent_70%)] blur-2xl"
      />
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
              Live mini studio
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
              A real QR, before you
              <span className="text-gradient"> commit to anything.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Type a link, pick a style, and watch the same four-pass ScanCheck
              the full studio uses run right here. No account. Nothing leaves
              your browser.
            </p>
          </div>
          <p className="hidden items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-xl lg:inline-flex">
            <span className="size-1.5 rounded-full bg-success" />
            Scan-verified as you type
          </p>
        </div>

        <div className="mt-9">
          <Suspense fallback={<MiniWorkbenchLoading />}>
            <MiniWorkbenchWithPresets />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
