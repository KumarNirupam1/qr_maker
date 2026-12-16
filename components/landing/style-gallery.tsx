import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { LandingQrPreview } from "@/components/landing/landing-qr-preview";
import {
  DEFAULT_SETTINGS,
  getPresetStyle,
  STYLE_PRESETS,
  type StylePreset,
} from "@/lib/presets";
import { serializeSettingsToSearch } from "@/lib/url-state";

const EXAMPLE_TEXT = "https://example.com";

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

export function StyleGallery() {
  return (
    <section
      id="styles"
      className="scroll-mt-20 border-t border-border/70"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              Style gallery
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Six ways to make a QR feel designed.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Real output from the studio, not mockups. Every preset is checked
              at full size, 50%, 25%, and with 1px blur.
            </p>
          </div>
          <Link
            href="/gallery"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Browse the catalog
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STYLE_PRESETS.map((preset, index) => (
            <article
              key={preset.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card"
            >
              <div
                className="relative flex aspect-square items-center justify-center p-6 sm:p-8"
                style={{
                  backgroundColor: preset.background.colors[0] ?? "#ffffff",
                }}
              >
                <span className="absolute top-4 left-5 font-mono text-[10px] tracking-[0.16em] text-[#141414]/70 uppercase">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <LandingQrPreview
                  presetId={preset.id}
                  text={EXAMPLE_TEXT}
                  size={480}
                  ariaLabel={`QR code preview in the ${preset.name} style`}
                  className="h-auto w-full max-w-[220px] drop-shadow-[0_18px_28px_rgba(20,20,20,0.12)]"
                />
              </div>

              <div className="flex flex-1 flex-col gap-3 border-t border-border/80 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-medium tracking-tight">{preset.name}</h3>
                  <span className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    {preset.moduleShape}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {preset.description}
                </p>
                <Link
                  href={buildPresetHref(preset)}
                  className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Use this style
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
