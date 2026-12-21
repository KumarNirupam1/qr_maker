import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";

import { MotionReveal } from "@/components/motion-reveal";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { PLAN_CATALOG } from "@/lib/entitlements";
import { cn } from "@/lib/utils";

const TEASER_TIERS = [
  {
    id: "free",
    name: PLAN_CATALOG.free.name,
    price: `$${PLAN_CATALOG.free.pricing.usd}`,
    suffix: "forever",
    badge: "Free",
    description: "Design, test and preview every style before deciding.",
    features: [
      "Full studio, all presets & templates",
      "Four-pass ScanCheck + contrast gate",
      "Watermarked 800px proof PNG",
    ],
    href: "/create",
    cta: "Start free",
    featured: false,
  },
  {
    id: "pro",
    name: PLAN_CATALOG.pro.name,
    price: `$${PLAN_CATALOG.pro.pricing.usd}`,
    suffix: "one-time",
    badge: "Most popular",
    description: "Clean, production-ready files for print and digital.",
    features: [
      "Clean 1024px & 2048px PNG",
      "Editable vector SVG",
      "Single-code 300 DPI print PDF",
      "No watermark · commercial use",
    ],
    href: "/pricing",
    cta: "Get Pro Pack",
    featured: true,
  },
  {
    id: "kit",
    name: PLAN_CATALOG.kit.name,
    price: `$${PLAN_CATALOG.kit.pricing.usd}`,
    suffix: "one-time",
    badge: "For print runs",
    description: "Everything in Pro, plus multi-up sheets for the print shop.",
    features: [
      "Everything in Pro Pack",
      "Multi-up print sheets & cut guides",
      "Safe margins for card, tent & sticker layouts",
    ],
    href: "/pricing",
    cta: "Get Print Kit",
    featured: false,
  },
];

export function PricingTeaser() {
  return (
    <section
      id="pricing"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/80 bg-[linear-gradient(180deg,#fbfaff_0%,#f4f1ff_48%,#fbfaff_100%)] py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-80 w-[54rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(109,74,255,0.16),transparent_66%)]"
      />
      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
            Simple one-time pricing
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
            Try everything free.
            <span className="block text-gradient">Pay once when you print.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            No subscription, no redirect server, no expiring codes. Your QR
            carries the data itself — forever.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-3 lg:items-center">
          {TEASER_TIERS.map((tier, index) => {
            const featured = tier.featured;
            const content = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p
                      className={cn(
                        "font-display text-xl leading-none font-semibold tracking-[-0.03em]",
                        featured ? "text-white" : "text-ink",
                      )}
                    >
                      {tier.name}
                    </p>
                    <span
                      className={cn(
                        "mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[9px] font-medium tracking-[0.12em] uppercase",
                        featured
                          ? "bg-white/16 text-white"
                          : "bg-qora-soft text-qora-strong",
                      )}
                    >
                      {featured ? (
                        <Sparkles className="size-3" aria-hidden="true" />
                      ) : null}
                      {tier.badge}
                    </span>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn(
                        "font-display text-5xl leading-none font-semibold tracking-[-0.055em] tabular-nums",
                        featured ? "text-white" : "text-ink",
                      )}
                    >
                      {tier.price}
                    </p>
                    <p
                      className={cn(
                        "mt-1.5 text-[11px]",
                        featured ? "text-white/65" : "text-muted-foreground",
                      )}
                    >
                      {tier.suffix}
                    </p>
                  </div>
                </div>

                <p
                  className={cn(
                    "mt-5 text-sm leading-relaxed",
                    featured ? "text-white/76" : "text-muted-foreground",
                  )}
                >
                  {tier.description}
                </p>

                <ul
                  className={cn(
                    "mt-6 grid gap-2.5 border-t pt-6 text-sm",
                    featured
                      ? "border-white/15 text-white/90"
                      : "border-hairline text-ink/80",
                  )}
                >
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full",
                          featured
                            ? "bg-white/18 text-white"
                            : "bg-qora-soft text-qora-strong",
                        )}
                      >
                        <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span className="leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.href}
                  className={qoraButtonClass({
                    variant: featured ? "light" : "secondary",
                    size: "md",
                    className: cn(
                      "mt-7 w-full",
                      featured &&
                        "border-transparent bg-white text-qora-strong hover:bg-white/92",
                    ),
                  })}
                >
                  {tier.cta}
                  <ArrowRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </>
            );

            return (
              <MotionReveal
                key={tier.id}
                delay={index * 0.06}
                className={cn("h-full", featured && "lg:-my-3")}
              >
                {featured ? (
                  <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/15 bg-[linear-gradient(150deg,#24105f_0%,#4d2ee4_48%,#7f5dff_100%)] p-6 text-white shadow-[0_40px_90px_-36px_rgba(54,34,143,0.7),inset_0_1px_0_rgba(255,255,255,0.22)] sm:p-7 lg:py-9">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(246,182,221,0.42),transparent_65%)]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.3),transparent_65%)]"
                    />
                    <div className="relative flex h-full flex-col">{content}</div>
                  </article>
                ) : (
                  <SpotlightCard className="flex h-full flex-col p-6 sm:p-7">
                    {content}
                  </SpotlightCard>
                )}
              </MotionReveal>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>
            Shown in USD. Dodo Payments automatically converts to your local
            currency and calculates taxes at checkout.
          </p>
          <Link
            href="/pricing"
            className="shrink-0 rounded-sm font-medium text-qora-strong underline decoration-qora/25 underline-offset-4 transition-colors outline-none hover:text-qora-deep hover:decoration-qora/60 focus-visible:ring-3 focus-visible:ring-qora/45"
          >
            Compare every feature
          </Link>
        </div>
      </div>
    </section>
  );
}
