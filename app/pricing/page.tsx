import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";

import { CheckoutAction } from "@/components/pricing/checkout-action";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDodoServerConfig } from "@/lib/dodo/config";
import { isDodoProductMapConfigured } from "@/lib/dodo/product-map";
import { getPrice, type Currency, type PaidPlanId } from "@/lib/entitlements";
import { resolvePricingCurrency } from "@/lib/pricing-currency";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "One-time pricing for QR Studio's clean HD, SVG, and print-ready exports.",
};

const TIERS = [
  {
    name: "Free",
    badge: "Free",
    description:
      "Explore every template, verify scan safety, and download a proof to evaluate your design.",
    features: [
      "Full studio preview & templates",
      "Live browser ScanCheck",
      "Watermarked 800px proof PNG",
      "No clean HD, SVG, or print files",
      "No account needed",
    ],
    href: "/create",
    plan: null,
    highlighted: false,
  },
  {
    name: "Pro Pack",
    badge: "One-time",
    description:
      "Brand-ready files for cards, posters, and packaging that keep working forever.",
    features: [
      "Clean 2048px HD PNG",
      "Clean editable Vector SVG",
      "Print PDF",
      "No watermark",
      "Full texture, logo & frame catalog",
    ],
    plan: "pro",
    highlighted: true,
  },
  {
    name: "Business Print Kit",
    badge: "One-time",
    description:
      "Printable counter and table layouts for cafes, shops, and local businesses.",
    features: [
      "Everything in Pro Pack",
      "Menu tents, review cards & UPI signs",
      "Printable sticker & counter layouts",
      "Print-ready layout files",
    ],
    plan: "kit",
    highlighted: false,
  },
] satisfies ReadonlyArray<{
  name: string;
  badge: string;
  description: string;
  features: readonly string[];
  href?: string;
  plan: PaidPlanId | null;
  highlighted: boolean;
}>;

type PricingSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

function formatPrice(amount: number, currency: Currency): string {
  return currency === "inr"
    ? `₹${amount.toLocaleString("en-IN")}`
    : `$${amount.toLocaleString("en-US")}`;
}

export default function PricingPage({
  searchParams,
}: {
  searchParams: PricingSearchParams;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Pricing
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Pay once. Keep your QR files forever.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Preview every template and ScanCheck for free. Choose a one-time
            plan for clean production files; your downloaded static QR codes
            keep working forever.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="mt-8 min-h-12 text-sm text-muted-foreground" role="status">
              Loading pricing options…
            </p>
          }
        >
          <PricingOptions searchParams={searchParams} />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}

async function PricingOptions({
  searchParams,
}: {
  searchParams: PricingSearchParams;
}) {
  await connection();
  const [params, requestHeaders] = await Promise.all([
    searchParams,
    headers(),
  ]);
  const currency = resolvePricingCurrency(
    params.currency,
    requestHeaders.get("x-vercel-ip-country"),
  );
  const dodoConfig = getDodoServerConfig();
  const checkoutEnabled = Boolean(
    dodoConfig?.webhookKey && isDodoProductMapConfigured(),
  );

  return (
    <>
      <div
        aria-label="Choose checkout currency"
        className="mb-6 flex flex-wrap items-center gap-2 text-sm"
      >
        <span className="mr-1 text-muted-foreground">Currency</span>
        {(["inr", "usd"] as const).map((option) => (
          <Link
            key={option}
            href={`/pricing?currency=${option}`}
            aria-current={currency === option ? "true" : undefined}
            className={
              currency === option
                ? "rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground"
                : "rounded-full border border-border px-4 py-2 text-muted-foreground hover:bg-muted"
            }
          >
            {option === "inr" ? "India · INR" : "International · USD"}
          </Link>
        ))}
        <Link
          href="/checkout/return"
          className="ml-auto text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Restore a purchase
        </Link>
      </div>

      {params.checkout === "cancelled" ? (
        <p className="mb-5 text-sm text-muted-foreground" role="status">
          Checkout wasn’t completed. You can try again whenever you’re ready.
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        {TIERS.map((tier) => (
          <Card
            key={tier.name}
            className={
              tier.highlighted
                ? "rounded-2xl border-accent ring-1 ring-accent/40"
                : "rounded-2xl"
            }
          >
            <CardHeader>
              <div className="mb-2 flex items-center justify-between gap-2">
                <CardTitle>{tier.name}</CardTitle>
                <Badge variant={tier.highlighted ? "default" : "secondary"}>
                  {tier.badge}
                </Badge>
              </div>
              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-3xl font-semibold tracking-tight">
                  {formatPrice(
                    tier.plan ? getPrice(tier.plan, currency) : 0,
                    currency,
                  )}
                </span>
                {tier.plan ? (
                  <span className="text-xs text-muted-foreground">
                    excl. taxes
                  </span>
                ) : null}
              </div>
              <CardDescription className="pt-1">
                {tier.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 text-sm text-muted-foreground">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-accent">
                      •
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="mt-auto">
              {tier.plan ? (
                <CheckoutAction
                  plan={tier.plan}
                  currency={currency}
                  enabled={checkoutEnabled}
                  featured={tier.highlighted}
                />
              ) : (
                <Link
                  href={tier.href ?? "/create"}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Start free
                </Link>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground">
        One-time prices for Pro Pack and Business Print Kit exclude
        applicable taxes, which are calculated by Dodo Payments at checkout.
        AI Style Copilot is not included.
      </p>
    </>
  );
}
