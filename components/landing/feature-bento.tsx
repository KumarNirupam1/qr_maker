import Link from "next/link";
import {
  ArrowRight,
  Check,
  Layers,
  LockKeyhole,
  Palette,
  Printer,
  ScanLine,
  Sparkles,
} from "lucide-react";

import { LazyQrPreview } from "@/components/landing/lazy-qr-preview";
import { MotionReveal } from "@/components/motion-reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TiltCard } from "@/components/ui/tilt-card";
import { QR_STYLES } from "@/lib/presets";

const SCAN_TESTS = ["Full size", "50% scale", "25% scale", "1px blur"];


export function FeatureBento() {
  return (
    <section id="why-qora" className="relative py-20 sm:py-24 lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
            Built for the real world
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
            Everything a print-ready QR
            <span className="block text-gradient">should be.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Beautiful enough for a brand campaign. Boringly reliable under a
            phone camera. All of it private, all of it yours.
          </p>
        </div>

        <MotionReveal className="mt-12">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
            <SpotlightCard className="flex flex-col p-5 sm:p-7 md:col-span-4 md:row-span-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_0%,rgba(109,74,255,0.16),transparent_55%),radial-gradient(ellipse_at_88%_100%,rgba(155,216,255,0.38),transparent_55%)]"
              />
              <div className="relative z-10 max-w-md">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-qora-soft px-3 py-1 text-[11px] font-semibold tracking-[0.02em] text-qora-strong">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Design that earns its print run
                </span>
                <h3 className="mt-4 font-display text-3xl leading-[1.04] font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
                  Looks like your brand.
                  <span className="block text-muted-foreground">
                    Reads like a plain QR.
                  </span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Rounded dots, soft gradients, hand-tuned contrast and
                  gallery-grade frames. The pretty part never gets in the way of
                  the scan.
                </p>
              </div>

              <div className="relative mt-6 flex min-h-[240px] flex-1 items-center justify-center sm:min-h-[280px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-[8%] top-1/2 h-[62%] -translate-y-1/2 rounded-full bg-qora/12 blur-3xl"
                />
                <TiltCard
                  intensity={6}
                  className="absolute top-2 left-[2%] z-10 w-[46%] max-w-[220px] -rotate-[7deg]"
                >
                  <div className="rounded-[1.6rem] border border-white/80 bg-white/75 p-2.5 shadow-[0_26px_50px_-28px_rgba(30,80,170,0.5)] backdrop-blur-lg">
                    <div className="flex aspect-square items-center justify-center rounded-[1.15rem] bg-[#eef7ff] p-4">
                      <LazyQrPreview
                        styleId="circles"
                        fill={{ kind: "solid", colors: ["#1247b8"] }}
                        background={{ kind: "solid", colors: ["#eef7ff"] }}
                        text="https://qora.studio/studio"
                        size={480}
                        ariaLabel="Circles QR style preview"
                        className="w-full drop-shadow-[0_12px_18px_rgba(24,64,130,0.14)]"
                      />
                    </div>
                  </div>
                </TiltCard>

                <TiltCard
                  intensity={5}
                  className="relative z-20 ml-auto w-[52%] max-w-[250px] translate-y-3 rotate-[4deg]"
                >
                  <div className="rounded-[1.75rem] border border-white/90 bg-white p-3 shadow-[0_34px_70px_-30px_rgba(54,34,143,0.55)]">
                    <div className="flex aspect-square items-center justify-center rounded-[1.25rem] bg-[#faf8ff] p-4">
                      <LazyQrPreview
                        styleId="smooth"
                        fill={{ kind: "solid", colors: ["#3b1d8f"] }}
                        background={{ kind: "solid", colors: ["#faf8ff"] }}
                        text="https://qora.studio"
                        size={480}
                        ariaLabel="Smooth QR style preview"
                        className="w-full drop-shadow-[0_14px_22px_rgba(60,34,150,0.18)]"
                      />
                    </div>
                    <div className="flex items-center justify-between px-1.5 pt-3 pb-1">
                      <span className="text-xs font-semibold tracking-[-0.01em] text-ink">
                        Smooth
                      </span>
                      <span className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                        ECC H
                      </span>
                    </div>
                  </div>
                </TiltCard>

                <span className="glass absolute right-[2%] bottom-0 z-30 hidden items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium text-ink sm:inline-flex">
                  <span className="size-1.5 rounded-full bg-success" />
                  Clean PNG · SVG · PDF
                </span>
              </div>
            </SpotlightCard>

            <SpotlightCard
              className="flex flex-col p-6 md:col-span-2"
              spotlightColor="rgb(19 122 77 / 13%)"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-success/10 text-success">
                  <ScanLine className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-4xl leading-none font-semibold tracking-[-0.05em] text-ink tabular-nums">
                  4<span className="text-qora">/</span>4
                </span>
              </div>
              <h3 className="mt-4 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink">
                ScanCheck, not guesswork.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Click Check QR to decode one four ways in your browser, plus a
                contrast floor of 4:1.
              </p>
              <ul className="mt-5 grid grid-cols-2 gap-2">
                {SCAN_TESTS.map((test) => (
                  <li
                    key={test}
                    className="flex items-center gap-1.5 rounded-full border border-success/15 bg-success/6 px-2.5 py-1.5 text-[11px] font-medium text-success"
                  >
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    {test}
                  </li>
                ))}
              </ul>
            </SpotlightCard>

            <SpotlightCard
              className="flex flex-col p-6 md:col-span-2"
              spotlightColor="rgb(31 95 255 / 12%)"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_100%_0%,rgba(155,216,255,0.4),transparent_58%)]"
              />
              <span className="flex size-10 items-center justify-center rounded-2xl bg-[#edf5ff] text-[#1f5fff]">
                <LockKeyhole className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink">
                Your data stays in the room.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                No uploads, no accounts, no server-side QR generation. Close the
                tab and nothing was stored anywhere.
              </p>
              <p className="mt-auto pt-5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                0 bytes uploaded · 100% browser-built
              </p>
            </SpotlightCard>

            <SpotlightCard
              className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between md:col-span-3"
              spotlightColor="rgb(246 182 221 / 18%)"
            >
              <div className="max-w-xs">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-[#fff0f8] text-[#b83280]">
                  <Printer className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink">
                  From screen to shelf.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Counter cards, table tents, stickers and multi-up sheets with
                  safe margins and cut guides.
                </p>
                <Link
                  href="/qr-code-for-restaurant-menu"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-qora-strong transition-colors outline-none hover:text-qora-deep focus-visible:ring-3 focus-visible:ring-qora/45"
                >
                  Browse print templates
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative mx-auto h-[168px] w-[190px] shrink-0">
                <div className="absolute inset-x-3 top-2 bottom-0 rotate-[-7deg] rounded-[1.2rem] bg-[#e9e2ff] shadow-[0_20px_40px_-24px_rgba(54,34,143,0.4)]" />
                <div className="absolute inset-x-2 top-1 bottom-1 rotate-[4deg] rounded-[1.2rem] border border-white bg-white p-3 shadow-[0_26px_48px_-24px_rgba(54,34,143,0.45)]">
                  <div className="flex items-center justify-between text-[8px] font-medium text-muted-foreground">
                    <span>A4 · 4-up</span>
                    <span>Qora</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg border border-dashed border-qora/20 p-2">
                    {[0, 1, 2, 3].map((cell) => (
                      <span
                        key={cell}
                        className="flex aspect-square items-center justify-center rounded-md bg-qora-soft/70 text-qora-strong"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="size-7"
                          fill="none"
                          aria-hidden="true"
                        >
                          <rect x="2" y="2" width="7" height="7" rx="2" fill="currentColor" />
                          <rect x="15" y="2" width="7" height="7" rx="2" fill="currentColor" />
                          <rect x="2" y="15" width="7" height="7" rx="2" fill="currentColor" />
                          <rect x="11" y="11" width="3" height="3" rx="1" fill="currentColor" />
                          <rect x="16" y="14" width="3" height="3" rx="1" fill="currentColor" />
                          <rect x="14" y="19" width="4" height="3" rx="1" fill="currentColor" />
                        </svg>
                      </span>
                    ))}
                  </div>
                </div>
                <span className="glass absolute -right-2 bottom-3 rounded-full px-2.5 py-1 text-[10px] font-medium text-ink">
                  300 DPI
                </span>
              </div>
            </SpotlightCard>

            <SpotlightCard
              className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between md:col-span-3"
              spotlightColor="rgb(109 74 255 / 14%)"
            >
              <div className="max-w-xs">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-qora-soft text-qora-strong">
                  <Palette className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink">
                  {QR_STYLES.length} shapes + artistic styles. Zero clip-art energy.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  From crisp squares to smooth connected modules — every shape
                  is scan-checked before it ships.
                </p>
                <Link
                  href="/gallery"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-qora-strong transition-colors outline-none hover:text-qora-deep focus-visible:ring-3 focus-visible:ring-qora/45"
                >
                  See the style library
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="relative mx-auto grid h-[168px] w-[190px] shrink-0 place-items-center">
                <span className="absolute top-5 left-9 size-[7.5rem] -rotate-6 rounded-[2rem] bg-[linear-gradient(135deg,#4c1d95,#7c3aed)] opacity-90 shadow-[0_24px_40px_-24px_rgba(60,34,150,0.6)]" />
                <span className="absolute top-9 left-16 size-[6.5rem] rotate-6 rounded-[1.8rem] bg-[linear-gradient(135deg,#0b3b8c,#1d5fd6)] shadow-[0_24px_40px_-24px_rgba(20,60,150,0.55)]" />
                <span className="absolute top-3 right-2 size-10 rotate-12 rounded-full bg-aurora-lime shadow-[0_16px_30px_-16px_rgba(70,110,0,0.4)]" />
                <div className="glass relative z-10 flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium text-ink">
                  <Layers className="size-3.5 text-qora" aria-hidden="true" />
                  New drops every season
                </div>
              </div>
            </SpotlightCard>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
