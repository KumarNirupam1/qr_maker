import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/create", label: "Create" },
  { href: "/gallery", label: "Design Catalog" },
  { href: "/pricing", label: "Pricing" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const feedbackEmail = process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim();

interface SiteFooterProps {
  withArt?: boolean;
}

export function SiteFooter({ withArt = false }: SiteFooterProps) {
  return (
    <footer className="border-t border-border/80">
      {withArt ? (
        <div className="relative overflow-hidden border-b border-border/70 bg-card/30">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-grain opacity-70"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 220"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-28 w-full text-foreground/20 sm:h-36"
          >
            <path
              d="M0 180 L120 118 L208 162 L342 86 L488 176 L624 108 L756 168 L904 90 L1048 154 L1200 104 V220 H0 Z"
              fill="currentColor"
              opacity="0.08"
            />
            <path
              d="M0 196 L148 126 L284 180 L430 102 L584 194 L736 128 L888 182 L1042 116 L1200 162"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle
              cx="1020"
              cy="62"
              r="26"
              className="fill-accent"
              opacity="0.85"
            />
          </svg>

          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                Ready to print?
              </p>
              <p className="mt-2 max-w-lg text-2xl font-semibold tracking-tight text-balance">
                Make a code worth keeping.
              </p>
            </div>
            <Link
              href="/create"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Open the Studio
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-medium text-foreground">QR Studio</span>
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {item.label}
            </Link>
          ))}
          {feedbackEmail ? (
            <a
              href={`mailto:${feedbackEmail}`}
              className="rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Feedback
            </a>
          ) : null}
        </div>

        <div className="flex flex-col gap-1 sm:items-end">
          <p>QR creation stays in your browser. Shared links can contain QR content.</p>
          <p>Always test a printed copy with your phone.</p>
        </div>
      </div>
    </footer>
  );
}
