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
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:pt-32 lg:pb-20">
        <span className="inline-flex items-center rounded-full border border-border bg-muted/40 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Qora · Legal
        </span>
        <h1 className="mt-4 text-4xl leading-[0.98] font-semibold tracking-[-0.05em] text-foreground sm:text-5xl">
          Terms of use
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: December 18, 2026
        </p>
        <p className="mt-6 rounded-xl border border-border bg-muted/30 p-4 text-sm leading-relaxed text-foreground/80">
          These are draft pre-launch terms, not reviewed legal terms. Do not
          rely on them as final terms for a commercial launch.
        </p>

        <div className="mt-8 grid gap-4">
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="rounded-xl border border-border bg-card p-5 sm:p-6"
            >
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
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
