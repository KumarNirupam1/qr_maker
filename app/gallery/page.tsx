import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Design Catalog",
  description:
    "Browse scan-verified QR presets and ready-to-print templates for menus, Google reviews, UPI payments, Wi-Fi, and events.",
};

const UPCOMING_KITS = [
  {
    title: "Restaurant Menu",
    tag: "Priority Kit",
    description:
      "Warm riso and editorial table-tent frames built for café tables and printed menus.",
  },
  {
    title: "Google Review Counter Card",
    tag: "Priority Kit",
    description:
      "High-contrast counter cards with clear CTA badges so customers leave reviews in one scan.",
  },
  {
    title: "UPI Payment & Guest Wi-Fi",
    tag: "Priority Kit",
    description:
      "Clean payment standees and Wi-Fi cards with payee checks and quiet-zone safety.",
  },
  {
    title: "Company Logo & Packaging",
    tag: "Coming Soon",
    description:
      "Center-logo QR styles with brand-safe backing plates and crisp SVG export.",
  },
  {
    title: "Wedding & Event Invites",
    tag: "Coming Soon",
    description:
      "Ticket and stamp frames tuned for RSVP links and photo sharing.",
  },
  {
    title: "Creator Link-in-Bio",
    tag: "Coming Soon",
    description:
      "Rounded and pixel modules ready for business cards, stickers, and portfolios.",
  },
];

export default function GalleryPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
              Design Catalog
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Print-ready templates, verified to scan
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Use-case templates and print kits are on the way. Start in the
              studio right now with our core presets.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Open Studio
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING_KITS.map((kit) => (
            <Card key={kit.title} className="rounded-2xl">
              <CardHeader>
                <div className="mb-2">
                  <Badge variant="secondary">{kit.tag}</Badge>
                </div>
                <CardTitle>{kit.title}</CardTitle>
                <CardDescription>{kit.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <Link
                  href="/create"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  Customize in studio →
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
