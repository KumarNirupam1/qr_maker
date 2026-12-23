import { Check, X } from "lucide-react";

import { MotionReveal } from "@/components/motion-reveal";

const TYPICAL_ITEMS = [
  "Monthly redirect subscription that breaks codes if you cancel",
  "No scan testing — low-contrast colors fail on real printed menus",
  "Your URLs and brand logos uploaded to third-party servers",
  "Generic square dots with zero texture, print guides, or quiet-zone protection",
];

const STUDIO_ITEMS = [
  "One-time payment. Static codes live inside the pattern forever",
  "Automated four-pass ScanCheck (full, 50%, 25%, 1px blur) + 4:1 contrast gate",
  "100% browser-only rendering — zero uploads, zero accounts required",
  "Halftone, pixel & hatch textures, safe logo clearing, SVG & 300 DPI PDF",
];

export function ComparisonSection() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            Why Qora
          </p>
          <h2 className="mt-3 text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
            Most generators rent you a redirect.
            <span className="block text-muted-foreground">
              We hand you the print file.
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <MotionReveal>
            <div className="flex h-full flex-col rounded-2xl border border-border bg-card/70 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-muted-foreground">
                  Typical QR generators
                </h3>
                <span className="rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                  Subscription trap
                </span>
              </div>
              <ul className="mt-6 grid gap-3.5 text-sm text-muted-foreground">
                {TYPICAL_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
                      <X className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.08}>
            <div className="flex h-full flex-col rounded-2xl border border-chrome bg-chrome p-6 text-chrome-text sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold tracking-[-0.02em]">
                  Qora
                </h3>
                <span className="rounded-full bg-terracotta px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-chrome-text uppercase">
                  Own it forever
                </span>
              </div>
              <ul className="mt-6 grid gap-3.5 text-sm text-chrome-text/90">
                {STUDIO_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/12 text-[#7ce0ab]">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
