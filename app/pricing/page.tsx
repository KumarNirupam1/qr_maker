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
    "Simple one-time USD pricing for Qora. Preview and ScanCheck every shape for free; pay once for clean QR exports or the full Pro print collection.",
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
      "Design with every shape, test your QR, and download a watermarked proof before you decide.",
    ctaLabel: "Open Studio free",
    features: [
      "All 5 shape styles in live preview",
      "Manual four-pass browser ScanCheck",
      "Logo, frames & color controls",
      "Watermarked PNG up to 1000px",
      "Static codes that never expire",
    ],
    featured: false,
  },
  {
    id: "clean_qr",
    name: PLAN_CATALOG.clean_qr.name,
    badge: "One-time · For one QR",
    priceUsd: PLAN_CATALOG.clean_qr.pricing.usd,
    subtitle: "excl. taxes · USD",
    description:
      "One clean, watermark-free QR for a card, menu, poster, or profile. Standard shapes, no subscription.",
    ctaLabel: "Get Clean QR — $4.99",
    features: [
      "Everything in Free",
      "No watermark on exports",
      "PNG & JPG up to 2000px + custom",
      "Clean editable vector SVG",
      "All 5 shape styles & custom colors",
      "Commercial use for one QR",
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
      "Everything in Clean QR plus print-ready PDFs, artistic styles, and the full frame collection.",
    ctaLabel: "Get Pro — $12",
    features: [
      "Everything in Clean QR",
      "Single-code 300 DPI print PDF",
      "Artistic styles: Circuit, Ink, Mosaic",
      "All 17 illustrated frames + downloads",
      "Print sheets & complete collection ZIP",
      "Developer docs & coding examples",
    ],
    featured: true,
  },
];

interface ComparisonRow {
  readonly label: string;
  readonly free: string | boolean;
  readonly clean: string | boolean;
  readonly pro: string | boolean;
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
      {
        label: "PNG export",
        free: "1000px, watermarked",
        clean: "Up to 2000px + custom",
        pro: "Up to 2000px + custom",
      },
      { label: "JPG export", free: false, clean: true, pro: true },
      { label: "Editable vector SVG", free: false, clean: true, pro: true },
      { label: "300 DPI single-code PDF", free: false, clean: false, pro: true },
      { label: "Watermark-free exports", free: false, clean: true, pro: true },
      { label: "Commercial usage rights", free: false, clean: true, pro: true },
    ],
  },
  {
    id: "design-safety",
    title: "Styling, privacy & scan safety",
    rows: [
      { label: "All 5 shape styles", free: true, clean: true, pro: true },
      { label: "Custom colors & quiet zone", free: true, clean: true, pro: true },
      {
        label: "Artistic styles (Circuit, Ink, Mosaic)",
        free: false,
        clean: false,
        pro: true,
      },
      { label: "Center logo with safe clearing", free: true, clean: true, pro: true },
      { label: "Four-pass browser ScanCheck", free: true, clean: true, pro: true },
      { label: "Error correction level H", free: true, clean: true, pro: true },
      { label: "100% browser-only (0 uploads)", free: true, clean: true, pro: true },
    ],
  },
  {
    id: "frames-print",
    title: "Frames, print layouts & sheets",
    rows: [
      { label: "Classic frames", free: true, clean: true, pro: true },
      { label: "17 illustrated premium frames", free: false, clean: false, pro: true },
      {
        label: "Individual clean frame downloads",
        free: false,
        clean: false,
        pro: true,
      },
      { label: "A4 / Letter multi-up print sheets", free: false, clean: false, pro: true },
      { label: "Complete collection ZIP", free: false, clean: false, pro: true },
      {
        label: "Developer docs & coding examples",
        free: false,
        clean: false,
        pro: true,
      },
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
              Every shape and ScanCheck runs free in your browser. Remove the
              watermark once for $4.99, or unlock PDFs, artistic styles, and the
              full frame collection with Pro for $12 — no subscriptions, no
              expiring links.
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
                Every group expanded — compare all three plans at a glance.
              </p>
            </div>

            <div className="grid gap-5">
              {INCLUDED_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className="overflow-hidden rounded-2xl border border-white/80 bg-white/55"
                >
                  <div className="border-b border-white/80 px-4 py-3 sm:px-5">
                    <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">
                      {group.title}
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/80 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                          <th className="py-2.5 pr-4 pl-4 font-medium sm:pl-5">
                            Feature
                          </th>
                          <th className="w-36 px-3 py-2.5 text-center font-medium">
                            Free
                          </th>
                          <th className="w-44 px-3 py-2.5 text-center font-medium">
                            Clean QR ($4.99)
                          </th>
                          <th className="w-36 px-3 py-2.5 text-center font-medium text-qora-strong">
                            Pro ($12)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/70">
                        {group.rows.map((row) => (
                          <tr key={row.label}>
                            <td className="py-3 pr-4 pl-4 text-muted-foreground sm:pl-5">
                              {row.label}
                            </td>
                            <td className="px-3 py-3 text-center">
                              <span className="inline-flex justify-center">
                                <CellValue value={row.free} />
                              </span>
                            </td>
                            <td className="px-3 py-3 text-center">
                              <span className="inline-flex justify-center">
                                <CellValue value={row.clean} />
                              </span>
                            </td>
                            <td className="px-3 py-3 text-center">
                              <span className="inline-flex justify-center">
                                <CellValue value={row.pro} />
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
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
    checkoutEnabled && getDodoProductId("pro_upgrade", "usd"),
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
                  Already have Clean QR? Upgrade to Pro for the{" "}
                  <span className="font-medium text-white tabular-nums">
                    $7.01
                  </span>{" "}
                  difference when the upgrade product is active.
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
