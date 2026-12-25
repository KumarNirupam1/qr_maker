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
      "Shared design links can contain design settings such as colours, shape, frame, payload type, and an optional built-in template ID. They never contain the content encoded in your QR, Wi-Fi credentials, uploaded logos, generated images, or scan history. Content stays in this browser, and older links that include a content parameter are ignored and that parameter is removed when the studio opens.",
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
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:pt-32 lg:pb-20">
        <span className="inline-flex items-center rounded-full border border-border bg-muted/40 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Qora · Legal
        </span>
        <h1 className="mt-4 text-4xl leading-[0.98] font-semibold tracking-[-0.05em] text-foreground sm:text-5xl">
          Privacy
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: December 25, 2026
        </p>
        <p className="mt-6 rounded-xl border border-border bg-muted/30 p-4 text-sm leading-relaxed text-foreground/80">
          Qora creates QR codes in your browser. Shared links contain design
          settings and an optional template ID only — never the content encoded
          in your QR, Wi-Fi credentials, or uploaded logos.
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
