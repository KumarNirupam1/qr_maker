import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Qora handles QR content, uploaded logos, shared links, and operational data.",
};

const SECTIONS = [
  {
    title: "QR content and uploaded logos",
    paragraphs: [
      "QR creation, rendering, and ScanCheck run in your browser. Qora does not send your QR payload to a QR-generation API or save generated QR images or uploaded logos in an application database.",
      "If you copy or open a shared design link, its URL can contain the QR payload as query parameters. Opening that link sends the URL to the website like any other page request; it can also remain in browser history and be visible to people you share it with. Do not put sensitive information, such as a private Wi-Fi password, in a link you intend to share.",
      "Uploaded logos remain in your browser and are not included in shared design links.",
    ],
  },
  {
    title: "Licences and payments (when enabled)",
    paragraphs: [
      "When checkout is configured, payment processing is handled by Dodo Payments as Merchant of Record. Qora stores the licence key in this browser for validation and restore. The application database stores only a one-way SHA-256 hash of the key, along with the plan, currency, provider payment reference, payment status, and customer email where provided, to validate access and support refunds.",
      "QR content, uploaded logos, generated images, and scan history are not sent to the payment provider. Dodo Payments processes payment details under its own privacy policy.",
    ],
  },
  {
    title: "Analytics and operational data",
    paragraphs: [
      "This version of Qora does not include product analytics or advertising trackers. The hosting provider may process ordinary technical request data to deliver and protect the website; provider-specific details will be added before public launch.",
      "If analytics or other third-party services are added later, this notice must be updated to identify them and explain any choices available to you.",
    ],
  },
  {
    title: "Feedback",
    paragraphs: [
      "If a feedback email is configured in the site footer, choosing it opens your own email application. Qora receives your message only if you choose to send it.",
    ],
  },
  {
    title: "Questions and notice status",
    paragraphs: [
      "This privacy notice describes the current pre-launch website. Hosting-provider details and an operator contact must be added before public launch.",
    ],
  },
];

export default function PrivacyPage() {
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
          Privacy
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: December 18, 2026
        </p>
        <p className="mt-6 rounded-[1.5rem] border border-qora/20 bg-qora-soft/60 p-4 text-sm leading-relaxed text-ink/80 shadow-[0_20px_50px_-42px_rgba(56,22,120,0.55)] backdrop-blur">
          Qora creates QR codes in your browser. Shared links can contain
          the content encoded in your QR, so treat them as sensitive when
          appropriate.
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
