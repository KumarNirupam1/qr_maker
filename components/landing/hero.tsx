import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { LandingQrPreview } from "@/components/landing/landing-qr-preview";

const HERO_POINTS = [
  "High error correction",
  "100% browser-built",
  "PNG + editable SVG",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-16 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            Static QR · No subscriptions
          </div>

          <h1 className="mt-7 text-[clamp(3.25rem,8vw,6.5rem)] leading-[0.9] font-semibold tracking-[-0.06em] text-balance">
            QR codes
            <br />
            <span className="text-accent">worth scanning.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Textured, brand-ready codes that get checked four ways before you
            print them. Design in your browser and keep a static code that
            never expires.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/create"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Make yours
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="#styles"
              className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-background/70 px-6 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              See the styles
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {HERO_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="size-3.5 text-accent"
                  aria-hidden="true"
                />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[470px] pb-6 lg:mx-0">
          <div className="relative flex min-h-[540px] flex-col overflow-hidden rounded-[28px] border border-foreground/15 bg-[#b5431a] p-5 sm:min-h-[590px] sm:p-7">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-30 mix-blend-multiply"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(20, 20, 20, 0.9) 0.8px, transparent 1.2px)",
                backgroundSize: "6px 6px",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-24 size-72 rounded-full bg-[#f2d98a]/85"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-grain" />

            <div className="relative flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#f4efe6] uppercase">
                QR Studio · Specimen 01
              </span>
              <span className="rounded-full border border-[#f4efe6]/30 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#f4efe6] uppercase">
                ECC H
              </span>
            </div>

            <div className="relative mt-9 -rotate-3 rounded-[22px] border border-[#141414]/10 bg-[#f4efe6] p-4 shadow-[0_30px_60px_-36px_rgba(20,20,20,0.65)] sm:p-5">
              <div className="flex items-center justify-between gap-3 font-mono text-[9px] tracking-[0.16em] text-[#141414]/70 uppercase">
                <span>Sample code</span>
                <span>Scan / 01</span>
              </div>
              <LandingQrPreview
                presetId="paper-ink"
                text="https://example.com"
                size={480}
                ariaLabel="Example QR code in the Paper Ink style"
                className="mt-3 h-auto w-full"
              />
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#141414]/10 pt-3">
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#141414] uppercase">
                  Scan to open
                </span>
                <span className="text-xs text-[#141414]/70">
                  example.com
                </span>
              </div>
            </div>

            <div className="relative mt-auto flex items-end justify-between gap-5 pt-8">
              <p className="max-w-[15ch] text-xl leading-[1.05] font-semibold tracking-tight text-[#f4efe6] sm:text-2xl">
                Printed things deserve better codes.
              </p>
              <span className="shrink-0 rounded-full border border-[#f4efe6]/30 px-3 py-1 font-mono text-[9px] tracking-[0.16em] text-[#f4efe6] uppercase">
                Browser-built
              </span>
            </div>
          </div>

          <div className="absolute right-5 -bottom-1 rotate-2 rounded-full border border-[#141414]/15 bg-[#f2d98a] px-4 py-2 font-mono text-[9px] tracking-[0.18em] text-[#141414] uppercase">
            Scan-checked
          </div>
        </div>
      </div>
    </section>
  );
}
