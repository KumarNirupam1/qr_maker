import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, Check, Minus } from "lucide-react";

import { CheckoutAction } from "@/components/pricing/checkout-action";
import { LicenseAwareUpgrade } from "@/components/pricing/license-aware-upgrade";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { getDodoServerConfig } from "@/lib/dodo/config";
import {
  getDodoProductId,
  isDodoProductMapConfigured,
} from "@/lib/dodo/product-map";
import { PLAN_CATALOG, type PaidPlanId } from "@/lib/entitlements";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple one-time USD pricing for Qora. Preview and ScanCheck every shape for free; pay once for clean QR exports or the full Pro print collection.",
};

function formatUsd(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

const FREE_PRICE = formatUsd(PLAN_CATALOG.free.pricing.usd);
const CLEAN_PRICE = formatUsd(PLAN_CATALOG.clean_qr.pricing.usd);
const PRO_PRICE = formatUsd(PLAN_CATALOG.pro.pricing.usd);
const UPGRADE_PRICE = formatUsd(
  PLAN_CATALOG.pro.pricing.usd - PLAN_CATALOG.clean_qr.pricing.usd,
);

interface PricingTier {
  readonly id: "free" | PaidPlanId;
  readonly name: string;
  readonly badge: string;
  readonly price: string;
  readonly suffix: string;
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
    price: FREE_PRICE,
    suffix: "forever",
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
    price: CLEAN_PRICE,
    suffix: "one-time",
    description:
      "One clean, watermark-free QR for a card, menu, poster, or profile. Standard shapes, no subscription.",
    ctaLabel: `Get Clean QR — ${CLEAN_PRICE}`,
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
    price: PRO_PRICE,
    suffix: "one-time",
    description:
      "Everything in Clean QR plus print-ready PDFs, artistic styles, and the full frame collection.",
    ctaLabel: `Get Pro — ${PRO_PRICE}`,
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
      {
        label: "Center logo with safe clearing",
        free: true,
        clean: true,
        pro: true,
      },
      {
        label: "Four-pass browser ScanCheck",
        free: true,
        clean: true,
        pro: true,
      },
      { label: "Error correction level H", free: true, clean: true, pro: true },
      {
        label: "100% browser-only (0 uploads)",
        free: true,
        clean: true,
        pro: true,
      },
    ],
  },
  {
    id: "frames-print",
    title: "Frames, print layouts & sheets",
    rows: [
      { label: "Classic frames", free: true, clean: true, pro: true },
      {
        label: "17 illustrated premium frames",
        free: false,
        clean: false,
        pro: true,
      },
      {
        label: "Individual clean frame downloads",
        free: false,
        clean: false,
        pro: true,
      },
      {
        label: "A4 / Letter multi-up print sheets",
        free: false,
        clean: false,
        pro: true,
      },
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
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {value}
      </span>
    );
  }
  return value ? (
    <Check
      className="mx-auto size-4 text-foreground"
      aria-label="Included"
    />
  ) : (
    <Minus
      className="mx-auto size-4 text-muted-foreground/60"
      aria-label="Not included"
    />
  );
}

export default function PricingPage({
  searchParams,
}: {
  searchParams: PricingSearchParams;
}) {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Pricing
          </p>
          <h1 className="mt-2 text-3xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-foreground sm:text-4xl">
            Pay once. Keep your QR files forever.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every shape and ScanCheck runs free in your browser. Remove the
            watermark once for {CLEAN_PRICE}, or unlock PDFs, artistic styles,
            and the full frame collection with Pro for {PRO_PRICE} — no
            subscriptions, no expiring links.
          </p>
        </div>

        <Suspense
          fallback={
            <p
              className="mt-10 min-h-12 text-sm text-muted-foreground"
              role="status"
            >
              Loading pricing options…
            </p>
          }
        >
          <PricingGrid searchParams={searchParams} />
        </Suspense>

        <section
          aria-labelledby="compare-heading"
          className="mt-14 rounded-xl border border-border bg-background p-5 sm:p-6"
        >
          <div className="mb-5">
            <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Full breakdown
            </p>
            <h2
              id="compare-heading"
              className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground"
            >
              What&apos;s included
            </h2>
          </div>

          <div className="grid gap-5">
            {INCLUDED_GROUPS.map((group) => (
              <div
                key={group.id}
                className="overflow-hidden rounded-lg border border-border"
              >
                <div className="border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
                  <h3 className="text-sm font-semibold text-foreground">
                    {group.title}
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="py-2.5 pr-4 pl-4 font-medium sm:pl-5">
                          Feature
                        </th>
                        <th className="w-36 px-3 py-2.5 text-center font-medium">
                          Free
                        </th>
                        <th className="w-44 px-3 py-2.5 text-center font-medium">
                          Clean QR ({CLEAN_PRICE})
                        </th>
                        <th className="w-36 px-3 py-2.5 text-center font-medium text-foreground">
                          Pro ({PRO_PRICE})
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {group.rows.map((row) => (
                        <tr key={row.label}>
                          <td className="py-3 pr-4 pl-4 text-muted-foreground sm:pl-5">
                            {row.label}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <CellValue value={row.free} />
                          </td>
                          <td className="px-3 py-3 text-center">
                            <CellValue value={row.clean} />
                          </td>
                          <td className="px-3 py-3 text-center">
                            <CellValue value={row.pro} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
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
    <div className="mt-8">
      {params.checkout === "cancelled" ? (
        <p
          className="mb-5 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
          role="status"
        >
          Checkout wasn&apos;t completed. You can try again whenever you&apos;re
          ready.
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {TIERS.map((tier) => {
          const isFeatured = tier.featured;
          return (
            <article
              key={tier.id}
              className={cn(
                "flex h-full flex-col rounded-xl border bg-background p-5 sm:p-6",
                isFeatured
                  ? "border-foreground ring-1 ring-foreground"
                  : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                  {tier.name}
                </h2>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-medium",
                    isFeatured
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {tier.badge}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-[-0.04em] text-foreground tabular-nums">
                  {tier.price}
                </span>
                <span className="text-xs text-muted-foreground">
                  {tier.suffix}
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {tier.description}
              </p>

              <div className="mt-5">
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
                  />
                )}
              </div>

              <ul className="mt-5 grid gap-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-foreground"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>

              {tier.id === "pro" ? (
                <p className="mt-auto pt-5 text-xs leading-relaxed text-muted-foreground">
                  Already have Clean QR? Upgrade to Pro for the{" "}
                  <span className="font-medium text-foreground tabular-nums">
                    {UPGRADE_PRICE}
                  </span>{" "}
                  difference when the upgrade product is active.
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      <LicenseAwareUpgrade enabled={upgradeCheckoutEnabled} />

      <div className="mt-7 flex flex-col items-start justify-between gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center">
        <p>
          Prices are in USD. Dodo Payments converts to your local currency at
          checkout and calculates applicable taxes.
        </p>
        <Link
          href="/checkout/return"
          className="shrink-0 rounded-md font-medium text-foreground underline underline-offset-4 transition-colors outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          Restore a purchase
        </Link>
      </div>
    </div>
  );
}
