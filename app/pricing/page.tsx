import type { Metadata } from "next";
import Link from "next/link";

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

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "See QR Studio's planned one-time pricing. Checkout and paid-plan limits are not live yet.",
};

const TIERS = [
  {
    name: "Free",
    priceInr: "₹0",
    priceUsd: "$0",
    badge: "Planned",
    description: "Try styles, verify scan safety, and export standard PNGs.",
    features: [
      "Core shapes & presets",
      "Automated browser ScanCheck",
      "800px PNG export (subtle mark)",
      "2 AI Style Copilot tries",
    ],
    cta: "Start creating",
    href: "/create",
    highlighted: false,
  },
  {
    name: "Pro Pack",
    priceInr: "₹199",
    priceUsd: "$7",
    badge: "Planned · One-time",
    description:
      "Everything you need for brand-ready, high-resolution exports that never expire.",
    features: [
      "2048px+ HD PNG & Print PDF",
      "Clean editable Vector SVG",
      "No watermark",
      "Full texture, logo & frame catalog",
      "40 AI Style Copilot prompts",
    ],
    cta: "Try free in Studio",
    href: "/create",
    highlighted: true,
  },
  {
    name: "Business Print Kit",
    priceInr: "₹499",
    priceUsd: "$15",
    badge: "Planned · One-time",
    description:
      "Multi-layout printable kits for cafes, shops, and local businesses.",
    features: [
      "Everything in Pro Pack",
      "Menu tents, review cards & UPI signs",
      "Printable sticker & counter layouts",
      "100 AI Style Copilot prompts",
    ],
    cta: "Browse catalog",
    href: "/gallery",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Pricing
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Planned plans. Free to create today.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            The plans and prices below are planned, not active offers.
            Payments and plan-based limits are not live yet; all current Studio
            exports are available to everyone.
          </p>
        </div>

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
                    {tier.priceInr}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    / {tier.priceUsd} international
                  </span>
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
                <Link
                  href={tier.href}
                  className={
                    tier.highlighted
                      ? "inline-flex h-10 w-full items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
                      : "inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                  }
                >
                  {tier.cta}
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
