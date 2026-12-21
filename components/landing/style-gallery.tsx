import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { LazyQrPreview } from "@/components/landing/lazy-qr-preview";
import { MotionReveal } from "@/components/motion-reveal";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { TiltCard } from "@/components/ui/tilt-card";
import { getPublicCatalogRows } from "@/lib/admin/catalog-public";
import { buildPublicStylePresets } from "@/lib/admin/catalog-public-merge";
import {
  DEFAULT_SETTINGS,
  getPresetStyle,
  type StylePreset,
} from "@/lib/presets";
import { serializeSettingsToSearch } from "@/lib/url-state";

const EXAMPLE_TEXT = "https://qora.studio";

const FEATURED_ORDER = [
  "violet-bloom",
  "mono-pop",
  "lagoon-blue",
  "rose-pop",
  "grove-green",
  "himalaya-dusk",
  "terracotta-riso",
  "pixel-cloud",
];

function buildPresetHref(preset: StylePreset): string {
  const settings = {
    ...DEFAULT_SETTINGS,
    ...getPresetStyle(preset),
    text: EXAMPLE_TEXT,
    size: 1024,
    frame: { kind: "none" as const },
  };

  return `/create?${serializeSettingsToSearch(settings)}`;
}

function sortPresets(presets: readonly StylePreset[]): StylePreset[] {
  return [...presets].sort((a, b) => {
    const rankA = FEATURED_ORDER.indexOf(a.id);
    const rankB = FEATURED_ORDER.indexOf(b.id);
    const orderA = rankA === -1 ? FEATURED_ORDER.length : rankA;
    const orderB = rankB === -1 ? FEATURED_ORDER.length : rankB;
    return orderA - orderB;
  });
}

function StyleGalleryLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading style presets…"
      role="status"
      className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="rounded-[1.75rem] border border-white/80 bg-white/65 p-3"
        >
          <div className="aspect-square w-full rounded-[1.3rem] bg-qora-soft/70 motion-safe:animate-pulse" />
          <div className="mt-4 h-5 w-28 rounded-full bg-qora-soft motion-safe:animate-pulse" />
          <div className="mt-3 h-3 w-full rounded-full bg-qora-soft/70 motion-safe:animate-pulse" />
          <div className="mt-2 h-3 w-2/3 rounded-full bg-qora-soft/70 motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
  );
}

async function StyleGalleryGrid() {
  const rows = await getPublicCatalogRows();
  const presets = sortPresets(buildPublicStylePresets(rows)).slice(0, 8);

  if (presets.length === 0) {
    return (
      <p className="mt-10 rounded-[1.75rem] border border-dashed border-qora/20 bg-white/70 p-8 text-center text-sm text-muted-foreground">
        No style presets are published right now. Open the studio to style a
        code manually.
      </p>
    );
  }

  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {presets.map((preset, index) => (
        <MotionReveal key={preset.id} delay={(index % 4) * 0.05} className="h-full">
          <TiltCard intensity={4} className="h-full">
            <Link
              href={buildPresetHref(preset)}
              aria-label={`Use the ${preset.name} style in the studio`}
              className="group block h-full rounded-[1.75rem] outline-none focus-visible:ring-3 focus-visible:ring-qora/45 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/85 bg-white/72 p-3 shadow-[0_26px_60px_-44px_rgba(54,34,143,0.45),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-[box-shadow,border-color] duration-300 group-hover:border-qora/20 group-hover:shadow-[0_34px_70px_-38px_rgba(54,34,143,0.5),inset_0_1px_0_rgba(255,255,255,0.95)]">
                <div
                  className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[1.3rem] p-5"
                  style={{
                    backgroundColor:
                      preset.background.colors[0] ?? "#faf8ff",
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-dot-soft opacity-45"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -top-10 -right-8 size-28 rounded-full bg-white/60 blur-2xl"
                  />
                  <span className="absolute top-3 left-3 z-10 rounded-full border border-white/85 bg-white/75 px-2.5 py-1 font-mono text-[9px] font-medium tracking-[0.12em] text-ink/60 uppercase backdrop-blur-sm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full border border-success/15 bg-white/80 px-2.5 py-1 font-mono text-[9px] font-medium tracking-[0.1em] text-success uppercase backdrop-blur-sm">
                    <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                    Verified
                  </span>
                  <LazyQrPreview
                    presetId={preset.id}
                    preset={preset}
                    text={EXAMPLE_TEXT}
                    size={480}
                    ariaLabel={`QR code preview in the ${preset.name} style`}
                    className="relative z-[1] w-[78%] drop-shadow-[0_18px_26px_rgba(35,22,95,0.16)] transition-transform duration-500 ease-out group-hover:-rotate-2 group-hover:scale-[1.045]"
                  />
                </div>

                <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl leading-tight font-semibold tracking-[-0.03em] text-ink">
                      {preset.name}
                    </h3>
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-hairline bg-white text-muted-foreground transition-colors duration-200 group-hover:border-qora/20 group-hover:bg-qora group-hover:text-white">
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    {preset.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-hairline/80 pt-3">
                    <span className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                      {preset.moduleShape} · {preset.finderShape}
                    </span>
                    <span className="text-xs font-medium text-qora-strong opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      Use style
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          </TiltCard>
        </MotionReveal>
      ))}
    </div>
  );
}

export function StyleGallery() {
  return (
    <section
      id="styles"
      className="relative scroll-mt-24 overflow-hidden border-y border-white/80 bg-[linear-gradient(180deg,#fbfaff_0%,#f4f1ff_48%,#fbfaff_100%)] py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-qora/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[52rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(109,74,255,0.14),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
              Style library
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
              Start with a look that
              <span className="block text-gradient">already scans.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Real output from the studio renderer — not mockups. Pick a style
              and it opens in the Studio with everything pre-filled.
            </p>
          </div>
          <Link
            href="/gallery"
            className={qoraButtonClass({
              variant: "secondary",
              size: "md",
              className: "shrink-0 self-start sm:self-auto",
            })}
          >
            Browse all styles
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <Suspense fallback={<StyleGalleryLoading />}>
          <StyleGalleryGrid />
        </Suspense>
      </div>
    </section>
  );
}
