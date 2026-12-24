import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

import { LazyQrPreview } from "@/components/landing/lazy-qr-preview";
import { MotionReveal } from "@/components/motion-reveal";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { TiltCard } from "@/components/ui/tilt-card";
import {
  ARTISTIC_STYLES,
  DEFAULT_SETTINGS,
  getStylePatch,
  QR_STYLES,
  type ArtisticStyleId,
  type QRStyleId,
} from "@/lib/presets";
import { serializeSettingsToSearch } from "@/lib/url-state";
import { cn } from "@/lib/utils";
import type { StyleSettings } from "@/types";

const EXAMPLE_TEXT = "https://qora.studio";
const DEMO_BACKGROUNDS = [
  "#ffffff",
  "#f7f5ff",
  "#f3f9ff",
  "#fff8f3",
  "#f5fbf7",
];

interface StyleShowcaseItem {
  id: string;
  name: string;
  description: string;
  styleId: QRStyleId;
  artisticStyle?: ArtisticStyleId;
  meta: string;
}

const SHOWCASE_ITEMS: readonly StyleShowcaseItem[] = [
  ...QR_STYLES.map((style) => ({
    id: style.id,
    name: style.name,
    description: style.description,
    styleId: style.id,
    meta: `${style.moduleShape} · ${style.finderShape}`,
  })),
  ...ARTISTIC_STYLES.map((style) => ({
    id: style.id,
    name: style.name,
    description: style.description,
    styleId: "classic" as const,
    artisticStyle: style.id,
    meta: "shape + artistic",
  })),
];

function buildStyleHref(item: StyleShowcaseItem): string {
  const settings: StyleSettings = {
    ...DEFAULT_SETTINGS,
    ...getStylePatch(item.styleId),
    artisticStyle: item.artisticStyle ?? "none",
    text: EXAMPLE_TEXT,
    size: 1024,
    frame: { kind: "none" },
  };

  return `/create?${serializeSettingsToSearch(settings)}`;
}

export function StyleShowcaseGrid({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {SHOWCASE_ITEMS.map((item, index) => (
        <MotionReveal
          key={item.id}
          delay={(index % 4) * 0.05}
          className="h-full"
        >
          <TiltCard intensity={4} className="h-full">
            <Link
              href={buildStyleHref(item)}
              aria-label={`Use the ${item.name} style in the studio`}
              className="group block h-full rounded-[1.75rem] outline-none focus-visible:ring-3 focus-visible:ring-qora/45 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/85 bg-white/72 p-3 shadow-[0_26px_60px_-44px_rgba(54,34,143,0.45),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-[box-shadow,border-color] duration-300 group-hover:border-qora/20 group-hover:shadow-[0_34px_70px_-38px_rgba(54,34,143,0.5),inset_0_1px_0_rgba(255,255,255,0.95)]">
                <div
                  className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[1.3rem] p-5"
                  style={{
                    backgroundColor:
                      DEMO_BACKGROUNDS[index % DEMO_BACKGROUNDS.length],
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
                    <Check
                      className="size-2.5"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                    Scannable
                  </span>
                  <LazyQrPreview
                    styleId={item.styleId}
                    artisticStyle={item.artisticStyle}
                    text={EXAMPLE_TEXT}
                    size={480}
                    ariaLabel={`QR code preview in the ${item.name} style`}
                    className="relative z-[1] w-[78%] drop-shadow-[0_18px_26px_rgba(35,22,95,0.16)] transition-transform duration-500 ease-out group-hover:-rotate-2 group-hover:scale-[1.045]"
                  />
                </div>

                <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl leading-tight font-semibold tracking-[-0.03em] text-ink">
                      {item.name}
                    </h3>
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-hairline bg-white text-muted-foreground transition-colors duration-200 group-hover:border-qora/20 group-hover:bg-qora group-hover:text-white">
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-hairline/80 pt-3">
                    <span className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                      {item.meta}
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
              Shape library
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
              Pick a shape.
              <span className="block text-gradient">Make the colors yours.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Five scan-tested module shapes plus three optional artistic
              treatments. Colors are always yours to set in the studio.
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

        <StyleShowcaseGrid className="mt-10" />
      </div>
    </section>
  );
}
