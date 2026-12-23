"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, QrCode, Sparkles, X } from "lucide-react";

import { QoraMark, QoraWordmark } from "@/components/brand/qora-logo";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { cn } from "@/lib/utils";

const PRODUCT_LINKS = [
  { href: "/create", label: "Studio" },
  { href: "/gallery", label: "Design catalog" },
  { href: "/pricing", label: "Pricing" },
  { href: "/pricing#faq", label: "FAQ" },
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

interface Charm {
  kind: "cat" | "qr" | "sparkle" | "chip";
  label?: string;
  className: string;
  rotate: number;
  delay: number;
}

const CHARMS: readonly Charm[] = [
  { kind: "cat", className: "left-[6%] top-[18%]", rotate: -10, delay: 0 },
  { kind: "qr", className: "left-[22%] top-[52%]", rotate: 9, delay: 0.4 },
  { kind: "sparkle", className: "left-[38%] top-[8%]", rotate: 0, delay: 0.2 },
  { kind: "chip", label: "scan me", className: "right-[34%] top-[44%]", rotate: -5, delay: 0.6 },
  { kind: "cat", className: "right-[19%] top-[8%]", rotate: 12, delay: 0.3 },
  { kind: "qr", className: "right-[7%] top-[42%]", rotate: -8, delay: 0.5 },
  { kind: "sparkle", className: "left-[54%] top-[64%]", rotate: 0, delay: 0.7 },
];

const COPYRIGHT_YEAR_FALLBACK = 2026;

function subscribeYear() {
  return () => {};
}

function getClientYear() {
  return new Date().getFullYear();
}

function getServerYear() {
  return COPYRIGHT_YEAR_FALLBACK;
}

function CharmTile({ charm }: { charm: Charm }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      drag={!reduceMotion}
      dragConstraints={{ left: -18, right: 18, top: -14, bottom: 14 }}
      dragElastic={0.18}
      dragMomentum={false}
      whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: 0 }}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      initial={false}
      animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
      transition={
        reduceMotion
          ? undefined
          : {
              y: {
                duration: 5 + charm.delay,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
                delay: charm.delay,
              },
            }
      }
      style={{ rotate: `${charm.rotate}deg` }}
      className={cn(
        "absolute z-10 touch-none select-none",
        !reduceMotion && "cursor-grab active:cursor-grabbing",
        charm.className,
      )}
    >
      {charm.kind === "cat" ? (
        <span className="flex size-14 items-center justify-center rounded-[1.15rem] border border-white/80 bg-white/85 shadow-[0_18px_36px_-18px_rgba(43,24,132,0.55)] backdrop-blur-md sm:size-16">
          <QoraMark size={44} className="shadow-none ring-0" />
        </span>
      ) : null}

      {charm.kind === "qr" ? (
        <span className="flex size-12 items-center justify-center rounded-2xl border border-white/55 bg-qora text-white shadow-[0_18px_36px_-16px_rgba(43,24,132,0.65)] sm:size-14">
          <QrCode className="size-5 sm:size-6" aria-hidden="true" />
        </span>
      ) : null}

      {charm.kind === "sparkle" ? (
        <span className="flex size-9 items-center justify-center rounded-full bg-aurora-lime text-qora-deep shadow-[0_14px_28px_-14px_rgba(43,24,132,0.55)]">
          <Sparkles className="size-4" aria-hidden="true" />
        </span>
      ) : null}

      {charm.kind === "chip" ? (
        <span className="inline-flex items-center rounded-full border border-white/65 bg-white/85 px-3 py-1.5 font-display text-xs font-semibold tracking-[-0.02em] text-qora-strong shadow-[0_14px_30px_-18px_rgba(43,24,132,0.55)] backdrop-blur-md sm:text-sm">
          {charm.label}
        </span>
      ) : null}
    </motion.div>
  );
}

export function SiteFooter({ withArt = false }: SiteFooterProps) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const year = useSyncExternalStore(subscribeYear, getClientYear, getServerYear);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aboutOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAboutOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [aboutOpen]);

  return (
    <>
      <footer
        className={cn(
          "relative isolate overflow-hidden",
          withArt
            ? "mt-10 bg-[linear-gradient(180deg,#ffffff_0%,#f7f5ff_24%,#ded7ff_48%,#a99bff_72%,#6d4aff_100%)]"
            : "mt-12 border-t border-hairline bg-[linear-gradient(180deg,#ffffff_0%,#f5f2ff_100%)]",
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(109,74,255,0.12),transparent_65%)]"
        />

        <div className="relative mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_repeat(3,minmax(0,0.65fr))] lg:gap-12">
            <div className="max-w-sm">
              <Link
                href="/"
                aria-label="Qora home"
                className="inline-flex rounded-full outline-none focus-visible:ring-3 focus-visible:ring-qora/45"
              >
                <QoraWordmark markSize={36} />
              </Link>
              <p className="mt-5 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.035em] text-ink text-balance">
                Make your mark.
                <span className="block text-qora-strong">Scan it forever.</span>
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Beautiful, reliable QR codes designed in your browser. Pay once,
                print anywhere, never rent a redirect.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-qora/12 bg-white/65 px-3 py-1.5 text-[11px] font-medium text-muted-foreground backdrop-blur-sm">
                  100% browser-only
                </span>
                <span className="rounded-full border border-qora/12 bg-white/65 px-3 py-1.5 text-[11px] font-medium text-muted-foreground backdrop-blur-sm">
                  Static · never expires
                </span>
              </div>
            </div>

            <FooterColumn title="Product" links={PRODUCT_LINKS} />
            <FooterColumn title="Use cases" links={USE_CASE_LINKS} />
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Company
              </p>
              <ul className="mt-4 grid gap-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setAboutOpen(true)}
                    className="rounded-sm text-left text-ink/72 transition-colors outline-none hover:text-qora-strong focus-visible:ring-3 focus-visible:ring-qora/45"
                  >
                    About Qora
                  </button>
                </li>
                {LEGAL_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="rounded-sm text-ink/72 transition-colors outline-none hover:text-qora-strong focus-visible:ring-3 focus-visible:ring-qora/45"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                {feedbackEmail ? (
                  <li>
                    <a
                      href={`mailto:${feedbackEmail}`}
                      className="rounded-sm text-ink/72 transition-colors outline-none hover:text-qora-strong focus-visible:ring-3 focus-visible:ring-qora/45"
                    >
                      Support
                    </a>
                  </li>
                ) : null}
              </ul>
              <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                Prices are in USD. Dodo Payments converts to your local currency
                and handles taxes at checkout.
              </p>
            </div>
          </div>

          {withArt ? (
            <div className="relative mt-12 h-[clamp(12rem,25vw,21rem)] select-none sm:mt-16">
              {CHARMS.map((charm, index) => (
                <CharmTile key={`${charm.kind}-${index}`} charm={charm} />
              ))}
              <p
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-[-0.08em] text-center font-display text-[clamp(9.5rem,27vw,24rem)] leading-[0.72] font-bold tracking-[-0.08em] text-white/95 drop-shadow-[0_24px_60px_rgba(45,24,145,0.22)]"
              >
                Qora
              </p>
            </div>
          ) : (
            <div className="mt-14 grid gap-3 border-t border-hairline pt-6 text-xs text-muted-foreground sm:flex sm:items-center sm:justify-between">
              <p>
                Your QR is generated in your browser. Optional share links encode
                settings in the URL.
              </p>
              <Link
                href="/create"
                className="inline-flex items-center gap-1.5 font-medium text-qora-strong underline-offset-4 hover:underline"
              >
                Start designing
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        <div
          className={cn(
            "relative mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8",
            withArt
              ? "mt-6 border-t border-white/25 py-5 pb-8 text-white/80"
              : "py-6 text-muted-foreground",
          )}
        >
          <p>© {year} Qora. Designed to be printed.</p>
          <p>Always test a printed copy with your phone before a bulk run.</p>
        </div>
      </footer>

      {aboutOpen ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => setAboutOpen(false)}
            className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-qora-title"
            className="relative w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/95 p-6 shadow-[0_40px_100px_-30px_rgba(43,24,132,0.5)] backdrop-blur-2xl sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(109,74,255,0.2),transparent_65%)]"
            />
            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <QoraMark size={40} />
                <div>
                  <h2
                    id="about-qora-title"
                    className="font-display text-2xl font-semibold tracking-[-0.035em] text-ink"
                  >
                    About Qora
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    QR codes that belong to you.
                  </p>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label="Close dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-white text-muted-foreground transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-qora/45"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
              <p>
                Qora is a browser-first design studio for static QR codes.
                Payloads, uploaded logos, QR generation, textures, and ScanCheck
                all stay on your device — nothing is uploaded to a server.
              </p>
              <p>
                A QR code you download is yours forever: it contains the data
                directly, so it never expires and never depends on a
                subscription. Paid files are clean, higher resolution, and
                print-ready.
              </p>
              <p>
                Checkout is handled by Dodo Payments as merchant of record, with
                prices shown in USD and local currency presented at checkout.
              </p>
            </div>

            <div className="relative mt-7 flex flex-wrap gap-2">
              <Link
                href="/create"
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
          </div>
        </div>
      ) : null}
    </>
  );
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
      <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
        {title}
      </p>
      <ul className="mt-4 grid gap-2.5 text-sm">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="rounded-sm text-ink/72 transition-colors outline-none hover:text-qora-strong focus-visible:ring-3 focus-visible:ring-qora/45"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
