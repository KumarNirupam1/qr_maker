import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Pre-launch terms for using Qora's browser-based QR creation tools.",
};

const SECTIONS = [
  {
    title: "The service",
    paragraphs: [
      "Qora provides browser-based tools for creating static QR codes and print layouts. A static QR code does not expire, but the website, file, or service encoded in it may change or become unavailable.",
      "Free Studio access includes a full preview, ScanCheck, and a watermarked proof PNG. Clean production files require a valid paid licence. Paid offers are one-time purchases, not subscriptions; checkout is available only when the payment provider is configured for the selected currency.",
    ],
  },
  {
    title: "Payments and refunds",
    paragraphs: [
      "Dodo Payments acts as Merchant of Record for purchases made through Qora and processes payments, applicable taxes, and refunds under its own checkout and policies. A purchase is not considered fulfilled until Qora verifies the payment and license with Dodo Payments.",
      "Refund eligibility and requests are handled through the payment provider. When a full refund is confirmed, the corresponding license is no longer valid. Already downloaded static QR files are not remotely disabled.",
    ],
  },
  {
    title: "Your responsibility",
    paragraphs: [
      "You are responsible for checking the destination and content encoded in each QR code before sharing or printing it. For payment codes, verify the payee details and make a small test payment. Only upload logos and other material you are allowed to use.",
      "Do not remove or obscure a watermark from a free proof, or present a proof file as a production-ready file.",
      "ScanCheck is an automated test, not a guarantee that every phone, camera, print process, or real-world condition will scan the code. Always test a proof at its final size and on the surface where it will be used.",
    ],
  },
  {
    title: "Acceptable use",
    paragraphs: [
      "Do not use Qora to create or distribute codes that facilitate unlawful activity, impersonation, fraud, or infringement of another person's rights. You remain responsible for the content and destination you choose.",
    ],
  },
  {
    title: "Intellectual property and automated access",
    paragraphs: [
      "Qora's site design, templates, artwork, copy, and code are owned by Qora or its licensors. A paid licence lets you use the downloaded QR files for your own business or personal purposes; it does not let you resell, redistribute, or claim the template or artwork as your own.",
      "Do not scrape, bulk-download, bypass watermarks or export limits, or use automated tools to reproduce the service, catalog, or artwork. You are responsible for confirming that any logo, image, or other material you upload is lawful for you to use.",
    ],
  },
  {
    title: "Availability and notice status",
    paragraphs: [
      "The website is provided on a pre-launch, best-effort basis and may change or be unavailable. These draft terms need review and operator details before the service is publicly launched or accepts payment.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
      <SiteHeader />
      <main className="relative mx-auto w-full max-w-3xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:pt-32 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_20%_0%,rgba(109,74,255,0.13),transparent_52%),radial-gradient(ellipse_at_82%_8%,rgba(155,216,255,0.28),transparent_50%)]"
        />
        <span className="inline-flex items-center rounded-full border border-white/85 bg-white/65 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-qora-strong uppercase shadow-[0_8px_20px_-14px_rgba(56,22,120,0.5)] backdrop-blur">
          Qora · Legal
        </span>
        <h1 className="mt-4 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
          Terms of use
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: December 18, 2026
        </p>
        <p className="mt-6 rounded-[1.5rem] border border-qora/20 bg-qora-soft/60 p-4 text-sm leading-relaxed text-ink/80 shadow-[0_20px_50px_-42px_rgba(56,22,120,0.55)] backdrop-blur">
          These are draft pre-launch terms, not reviewed legal terms. Do not
          rely on them as final terms for a commercial launch.
        </p>

        <div className="mt-8 grid gap-4">
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="rounded-[1.5rem] border border-white/80 bg-white/55 p-5 shadow-[0_22px_52px_-46px_rgba(48,22,120,0.45)] backdrop-blur-xl sm:p-6"
            >
              <h2 className="font-display text-xl font-semibold tracking-[-0.03em] text-ink">
                {section.title}
              </h2>
              <div className="mt-3 grid gap-3 text-sm leading-relaxed text-muted-foreground">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter withArt />
    </div>
  );
}
