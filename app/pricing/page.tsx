import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, Check, Minus } from "lucide-react";

import { CheckoutAction } from "@/components/pricing/checkout-action";
import { LicenseAwareUpgrade } from "@/components/pricing/license-aware-upgrade";
import { FaqSplit } from "@/components/pricing/faq-split";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getDodoServerConfig } from "@/lib/dodo/config";
import {
  getDodoProductId,
  isDodoProductMapConfigured,
} from "@/lib/dodo/product-map";
import { PLAN_CATALOG, type PaidPlanId } from "@/lib/entitlements";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple one-time USD pricing for Qora. Preview and ScanCheck every style for free; pay once for clean PNG, SVG, and print PDF exports.",
};

interface PricingTier {
  readonly id: "free" | PaidPlanId;
  readonly name: string;
  readonly badge: string;
  readonly priceUsd: number;
  readonly subtitle: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly features: readonly string[];
  readonly featured: boolean;
}

const TIERS: readonly PricingTier[] = [
  {
    id: "free",
    name: PLAN_CATALOG.free.name,
    badge: "Free forever",
    priceUsd: PLAN_CATALOG.free.pricing.usd,
    subtitle: "No account required",
    description:
      "Design with every preset, run four-pass ScanCheck, and download a watermarked proof before you decide.",
    ctaLabel: "Open Studio free",
    features: [
      "Full studio preview & all presets",
      "Four-pass browser ScanCheck",
      "Logo, frames & share links",
      "Watermarked 800px proof PNG",
      "Static codes that never expire",
    ],
    featured: false,
  },
  {
    id: "pro",
    name: PLAN_CATALOG.pro.name,
    badge: "Most popular · One-time",
    priceUsd: PLAN_CATALOG.pro.pricing.usd,
    subtitle: "excl. taxes · USD",
    description:
      "Clean, watermark-free production files for cards, menus, packaging, and digital profiles.",
    ctaLabel: "Get Pro Pack — $12",
    features: [
      "Everything in Free",
      "Clean 1024px & 2048px HD PNG",
      "Editable vector SVG (clean paths)",
      "Single-code 300 DPI print PDF",
      "No watermark · commercial use",
    ],
    featured: true,
  },
  {
    id: "kit",
    name: PLAN_CATALOG.kit.name,
    badge: "One-time",
    priceUsd: PLAN_CATALOG.kit.pricing.usd,
    subtitle: "excl. taxes · USD",
    description:
      "The complete collection: every frame and format, print sheets, examples, and a browser-generated ZIP.",
    ctaLabel: "Get Print Kit — $29",
    features: [
      "Everything in Pro Pack",
      "All 17 illustrated frames in one ZIP",
      "PNG, JPG, SVG & 300 DPI PDF collection",
      "A4/Letter print sheets + palette assets",
      "HTML, JavaScript & React examples with docs",
    ],
    featured: false,
  },
];

interface ComparisonRow {
  readonly label: string;
  readonly free: string | boolean;
  readonly pro: string | boolean;
  readonly kit: string | boolean;
}

const INCLUDED_GROUPS: readonly {
  readonly id: string;
  readonly title: string;
  readonly rows: readonly ComparisonRow[];
}[] = [
  {
    id: "exports",
    title: "Export formats & resolution",
    rows: [
      { label: "PNG export", free: "800px proof", pro: "1024 / 2048px", kit: "1024 / 2048px" },
      { label: "Watermark-free files", free: false, pro: true, kit: true },
      { label: "Editable Vector SVG", free: false, pro: true, kit: true },
      { label: "300 DPI single-code PDF", free: false, pro: true, kit: true },
      { label: "Commercial usage rights", free: false, pro: true, kit: true },
    ],
  },
  {
    id: "design-safety",
    title: "Styling, privacy & scan safety",
    rows: [
      { label: "All presets & use-case templates", free: true, pro: true, kit: true },
      { label: "Four-pass browser ScanCheck", free: true, pro: true, kit: true },
      { label: "Error correction level H", free: true, pro: true, kit: true },
      { label: "Center logo with safe clearing", free: true, pro: true, kit: true },
      { label: "100% browser-only (0 uploads)", free: true, pro: true, kit: true },
    ],
  },
  {
    id: "print-kits",
    title: "Business print layouts & sheets",
    rows: [
      { label: "Classic frames & 17 illustrated frames", free: true, pro: true, kit: true },
      { label: "Individual clean frame downloads", free: false, pro: true, kit: true },
      { label: "Complete collection ZIP", free: false, pro: false, kit: true },
      { label: "A4 / Letter multi-up print sheets", free: false, pro: false, kit: true },
      { label: "Integration examples & developer docs", free: false, pro: false, kit: true },
    ],
  },
];

type PricingSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

function CellValue({ value }: { value: string | boolean }) {
  if (typeof value === "string") {
    return (
      <span className="font-mono text-xs tabular-nums text-foreground">
        {value}
      </span>
    );
  }
  return value ? (
    <span className="inline-flex items-center justify-center rounded-full bg-accent-soft p-1 text-terracotta-strong">
      <Check className="size-3.5" aria-label="Included" />
    </span>
  ) : (
    <Minus className="size-4 text-muted-foreground/60" aria-label="Not included" />
  );
}

export default function PricingPage({
  searchParams,
}: {
  searchParams: PricingSearchParams;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="relative flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[540px] bg-[radial-gradient(ellipse_at_18%_0%,rgba(109,74,255,0.14),transparent_52%),radial-gradient(ellipse_at_82%_4%,rgba(155,216,255,0.3),transparent_50%)]"
        />
        <section className="mx-auto w-full max-w-6xl px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pt-32 lg:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/65 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase shadow-[0_8px_20px_-14px_rgba(56,22,120,0.5)] backdrop-blur">
              Simple one-time pricing
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.055em] text-balance text-ink sm:text-5xl lg:text-[4rem]">
              Pay once.{" "}
              <span className="block text-gradient-qora">
                Keep your QR files forever.
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Every style and ScanCheck runs free in your browser. Upgrade once
              when you need clean production PNG, editable SVG, or print-ready
              PDF layouts — no subscriptions, no expiring links.
            </p>
          </div>

          <Suspense
            fallback={
              <p
                className="mt-10 min-h-12 text-center text-sm text-muted-foreground"
                role="status"
              >
                Loading pricing options…
              </p>
            }
          >
            <PricingGrid searchParams={searchParams} />
          </Suspense>

          <div className="mt-14 rounded-[1.75rem] border border-white/80 bg-white/60 p-5 shadow-[0_24px_60px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl sm:p-7">
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase">
                  Full breakdown
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.04em] text-ink">
                  What&apos;s included
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Static QR codes never depend on our servers after download.
              </p>
            </div>

            <Accordion
              defaultValue={["exports"]}
              className="divide-y divide-white/80"
            >
              {INCLUDED_GROUPS.map((group) => (
                <AccordionItem key={group.id} value={group.id} className="border-white/80">
                  <AccordionTrigger className="py-4 text-base font-medium text-ink no-underline hover:no-underline hover:text-qora-strong">
                    {group.title}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-white/80 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                            <th className="py-2.5 pr-4 font-medium">Feature</th>
                            <th className="w-28 px-3 py-2.5 text-center font-medium">
                              Free
                            </th>
                            <th className="w-32 px-3 py-2.5 text-center font-medium text-qora-strong">
                              Pro ($12)
                            </th>
                            <th className="w-32 pl-3 py-2.5 text-center font-medium">
                              Kit ($29)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/70">
                          {group.rows.map((row) => (
                            <tr key={row.label}>
                              <td className="py-3 pr-4 text-muted-foreground">
                                {row.label}
                              </td>
                              <td className="px-3 py-3 text-center">
                                <span className="inline-flex justify-center">
                                  <CellValue value={row.free} />
                                </span>
                              </td>
                              <td className="px-3 py-3 text-center">
                                <span className="inline-flex justify-center">
                                  <CellValue value={row.pro} />
                                </span>
                              </td>
                              <td className="pl-3 py-3 text-center">
                                <span className="inline-flex justify-center">
                                  <CellValue value={row.kit} />
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <FaqSplit />
      </main>

      <SiteFooter withArt />
    </div>
  );
}

async function PricingGrid({
  searchParams,
}: {
  searchParams: PricingSearchParams;
}) {
  await connection();
  const params = await searchParams;
  const dodoConfig = getDodoServerConfig();
  const checkoutEnabled = Boolean(
    dodoConfig?.webhookKey && isDodoProductMapConfigured(),
  );
  const upgradeCheckoutEnabled = Boolean(
    checkoutEnabled && getDodoProductId("kit_upgrade", "usd"),
  );

  return (
    <div className="mt-12">
      {params.checkout === "cancelled" ? (
        <p
          className="mx-auto mb-6 max-w-xl rounded-2xl border border-white/80 bg-white/70 px-4 py-3 text-center text-sm text-muted-foreground shadow-sm backdrop-blur"
          role="status"
        >
          Checkout wasn&apos;t completed. You can try again whenever you&apos;re
          ready.
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3 lg:items-stretch">
        {TIERS.map((tier) => {
          const isFeatured = tier.featured;
          return (
            <article
              key={tier.id}
              className={cn(
                "relative flex flex-col overflow-hidden rounded-[2rem] border p-6 transition-all duration-200 sm:p-7",
                isFeatured
                  ? "border-white/20 bg-[linear-gradient(150deg,#1f0e54_0%,#4425d2_52%,#7a59ff_100%)] text-white shadow-[0_40px_90px_-42px_rgba(54,34,143,0.85),inset_0_1px_0_rgba(255,255,255,0.22)] lg:-my-2"
                  : "border-white/80 bg-white/60 text-ink shadow-[0_24px_60px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl hover:-translate-y-0.5 hover:bg-white/80",
              )}
            >
              {isFeatured ? (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-12 size-56 rounded-full bg-[radial-gradient(circle,rgba(246,182,221,0.32),transparent_65%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.3),transparent_65%)]"
                  />
                </>
              ) : null}

              <div className="relative flex items-center justify-between gap-2">
                <h2
                  className={cn(
                    "font-display text-xl font-semibold tracking-[-0.035em]",
                    isFeatured ? "text-white" : "text-ink",
                  )}
                >
                  {tier.name}
                </h2>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.1em] uppercase",
                    isFeatured
                      ? "bg-white/14 text-white/85 backdrop-blur"
                      : "bg-qora-soft text-qora-strong",
                  )}
                >
                  {tier.badge}
                </span>
              </div>

              <div className="relative mt-5 flex items-baseline gap-2">
                <span
                  className={cn(
                    "font-display text-5xl font-semibold tracking-[-0.055em] tabular-nums sm:text-6xl",
                    isFeatured ? "text-white" : "text-ink",
                  )}
                >
                  ${tier.priceUsd}
                </span>
                <span
                  className={cn(
                    "text-xs",
                    isFeatured ? "text-white/55" : "text-muted-foreground",
                  )}
                >
                  {tier.subtitle}
                </span>
              </div>

              <p
                className={cn(
                  "relative mt-3 text-sm leading-relaxed",
                  isFeatured ? "text-white/70" : "text-muted-foreground",
                )}
              >
                {tier.description}
              </p>

              <div className="relative mt-6">
                {tier.id === "free" ? (
                  <Link
                    href="/create"
                    className={qoraButtonClass({
                      variant: "secondary",
                      size: "md",
                      className: "w-full",
                    })}
                  >
                    {tier.ctaLabel}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <CheckoutAction
                    plan={tier.id}
                    label={tier.ctaLabel}
                    enabled={checkoutEnabled}
                    tone={isFeatured ? "dark" : "light"}
                  />
                )}
              </div>

              <ul
                className={cn(
                  "relative mt-6 grid gap-2.5 border-t pt-6 text-sm",
                  isFeatured
                    ? "border-white/15 text-white/80"
                    : "border-white/80 text-muted-foreground",
                )}
              >
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        isFeatured ? "text-aurora-lime" : "text-qora",
                      )}
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {tier.id === "pro" ? (
                <p className="relative mt-auto pt-6 text-xs leading-relaxed text-white/55">
                  Need the complete collection later? Pro owners upgrade to Kit
                  for{" "}
                  <span className="font-medium text-white tabular-nums">
                    $17
                  </span>{" "}
                  once the upgrade product is active.
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      <LicenseAwareUpgrade enabled={upgradeCheckoutEnabled} />

      <div className="mt-7 flex flex-col items-center justify-between gap-3 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
        <p>
          Prices are in USD. Dodo Payments converts to your local currency at
          live rates and calculates applicable taxes at checkout.
        </p>
        <Link
          href="/checkout/return"
          className="shrink-0 font-medium text-qora-strong underline decoration-qora/30 underline-offset-4 transition-colors hover:decoration-qora"
        >
          Restore a purchase
        </Link>
      </div>
    </div>
  );
}
