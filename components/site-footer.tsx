"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { QoraWordmark } from "@/components/brand/qora-logo";
import { qoraButtonClass } from "@/components/ui/qora-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PRODUCT_LINKS = [
  { href: "/", label: "Studio" },
  { href: "/gallery", label: "Gallery" },
  { href: "/pricing", label: "Pricing" },
  { href: "/checkout/return", label: "Restore purchase" },
];

const USE_CASE_LINKS = [
  { href: "/qr-code-for-restaurant-menu", label: "Restaurant menus" },
  { href: "/qr-code-for-google-reviews", label: "Google reviews" },
  { href: "/qr-code-for-upi-payment", label: "UPI payments" },
  { href: "/qr-code-for-wifi", label: "Guest Wi-Fi" },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const feedbackEmail = process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim();

interface SiteFooterProps {
  withArt?: boolean;
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
        {title}
      </h2>
      <ul className="mt-4 grid gap-2.5 text-sm">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="rounded-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({ withArt = false }: SiteFooterProps = {}) {
  void withArt;
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <>
      <footer className="border-t border-border bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.65fr))] lg:gap-12">
            <div className="max-w-sm">
              <Link
                href="/"
                aria-label="Qora home"
                className="inline-flex rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <QoraWordmark markSize={32} />
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Static QR codes designed in your browser. Pay once, print
                anywhere, and never depend on a redirect service.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                100% browser-only · Error correction H · Four-scale ScanCheck
              </p>
            </div>

            <FooterColumn title="Product" links={PRODUCT_LINKS} />
            <FooterColumn title="Use cases" links={USE_CASE_LINKS} />
            <div>
              <h2 className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
                Company
              </h2>
              <ul className="mt-4 grid gap-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setAboutOpen(true)}
                    className="rounded-sm text-left text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
                  >
                    About Qora
                  </button>
                </li>
                {LEGAL_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="rounded-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                {feedbackEmail ? (
                  <li>
                    <a
                      href={`mailto:${feedbackEmail}`}
                      className="rounded-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
                    >
                      Support
                    </a>
                  </li>
                ) : null}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Prices are in USD. Dodo Payments converts to your local currency
                and handles taxes at checkout.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Qora. Designed to be printed.</p>
            <p>Always test a printed copy with your phone before a bulk run.</p>
          </div>
        </div>
      </footer>

      <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
        <DialogContent className="max-w-lg gap-4 rounded-xl border border-border bg-background p-6 shadow-none sm:max-w-lg">
          <DialogHeader className="gap-1.5">
            <DialogTitle className="text-xl font-semibold tracking-[-0.02em]">
              About Qora
            </DialogTitle>
            <DialogDescription>
              QR codes that belong to you.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Qora is a browser-first design studio for static QR codes.
              Payloads, uploaded logos, QR generation, textures, and ScanCheck
              all stay on your device — nothing is uploaded to a server.
            </p>
            <p>
              A downloaded QR code is yours forever: it contains the data
              directly, so it never expires and never depends on a
              subscription. Paid files are clean, higher resolution, and
              print-ready.
            </p>
            <p>
              Checkout is handled by Dodo Payments as merchant of record, with
              prices shown in USD and local currency presented at checkout.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/"
              onClick={() => setAboutOpen(false)}
              className={qoraButtonClass({ size: "md" })}
            >
              Open Studio
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/privacy"
              onClick={() => setAboutOpen(false)}
              className={qoraButtonClass({ variant: "secondary", size: "md" })}
            >
              Privacy
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
