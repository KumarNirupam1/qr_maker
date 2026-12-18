import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const TIERS = [
  {
    name: "Free",
    price: "₹0",
    note: "Planned",
    features: ["Full preview & ScanCheck", "Watermarked 800px proof"],
    highlighted: false,
  },
  {
    name: "Pro Pack",
    price: "₹199 / $12",
    note: "Planned · One-time",
    features: ["Clean 2048px PNG + SVG", "No watermark", "Full style catalog"],
    highlighted: true,
  },
];

export function PricingTeaser() {
  return (
    <section className="border-t border-border/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-12">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              Planned pricing
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Free proof today. Clean files with a one-time upgrade.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              These are launch targets, not active offers. Checkout is not live
              yet; free Studio access includes a full preview, ScanCheck, and a
              watermarked 800px proof PNG.
            </p>
            <Link
              href="/pricing"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              See launch pricing
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={
                  tier.highlighted
                    ? "rounded-3xl border border-accent/40 bg-accent/5 p-5 sm:p-6"
                    : "rounded-3xl border border-border bg-card p-5 sm:p-6"
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                      {tier.name}
                    </p>
                    <p className="mt-4 text-3xl font-semibold tracking-tight">
                      {tier.price}
                    </p>
                  </div>
                  <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[9px] font-medium text-muted-foreground">
                    {tier.note}
                  </span>
                </div>
                <ul className="mt-5 grid gap-2 text-sm text-muted-foreground">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-3.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
