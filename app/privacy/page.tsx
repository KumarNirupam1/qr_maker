import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How QR Studio handles QR content, uploaded logos, shared links, and operational data.",
};

const SECTIONS = [
  {
    title: "QR content and uploaded logos",
    paragraphs: [
      "QR creation, rendering, and ScanCheck run in your browser. QR Studio does not send your QR payload to a QR-generation API or save generated QR images or uploaded logos in an application database.",
      "If you copy or open a shared design link, its URL can contain the QR payload as query parameters. Opening that link sends the URL to the website like any other page request; it can also remain in browser history and be visible to people you share it with. Do not put sensitive information, such as a private Wi-Fi password, in a link you intend to share.",
      "Uploaded logos remain in your browser and are not included in shared design links.",
    ],
  },
  {
    title: "Licences and payments (when enabled)",
    paragraphs: [
      "When checkout is configured, payment processing is handled by Dodo Payments as Merchant of Record. QR Studio stores the licence key in this browser for validation and restore. The application database stores only a one-way SHA-256 hash of the key, along with the plan, currency, provider payment reference, payment status, and customer email where provided, to validate access and support refunds.",
      "QR content, uploaded logos, generated images, and scan history are not sent to the payment provider. Dodo Payments processes payment details under its own privacy policy.",
    ],
  },
  {
    title: "Analytics and operational data",
    paragraphs: [
      "This version of QR Studio does not include product analytics or advertising trackers. The hosting provider may process ordinary technical request data to deliver and protect the website; provider-specific details will be added before public launch.",
      "If analytics or other third-party services are added later, this notice must be updated to identify them and explain any choices available to you.",
    ],
  },
  {
    title: "Feedback",
    paragraphs: [
      "If a feedback email is configured in the site footer, choosing it opens your own email application. QR Studio receives your message only if you choose to send it.",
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
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        <p className="mb-3 font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
          QR Studio · Legal
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Privacy
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: December 18, 2026
        </p>
        <p className="mt-6 rounded-2xl border border-accent/30 bg-accent/5 p-4 text-sm leading-relaxed">
          QR Studio creates QR codes in your browser. Shared links can contain
          the content encoded in your QR, so treat them as sensitive when
          appropriate.
        </p>

        <div className="mt-9 grid gap-8">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold tracking-tight">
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
      <SiteFooter />
    </div>
  );
}
