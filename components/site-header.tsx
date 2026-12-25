"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { QoraWordmark } from "@/components/brand/qora-logo";
import { qoraButtonClass } from "@/components/ui/qora-button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const GITHUB_URL = "https://github.com/KumarNirupam1/qr_maker";

const NAV_LINKS = [
  { href: "/gallery", label: "Gallery" },
  { href: "/pricing", label: "Pricing" },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-14 w-full max-w-[84rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Qora home"
          className="shrink-0 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <QoraWordmark markSize={28} />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                  active
                    ? "bg-qora-soft text-qora-strong"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            GitHub
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Qora on GitHub"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            <Menu className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          id="mobile-navigation"
          side="right"
          showCloseButton={false}
          className="w-[min(21rem,calc(100vw-2rem))] gap-0 border-l border-border bg-background p-0 shadow-none"
        >
          <SheetHeader className="flex-row items-center justify-between gap-4 border-b border-border p-4">
            <SheetTitle className="text-base font-semibold">
              <QoraWordmark markSize={26} />
            </SheetTitle>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </SheetHeader>

          <nav aria-label="Mobile navigation" className="grid gap-1 p-4">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-foreground hover:bg-muted"
            >
              Studio
            </Link>
            {NAV_LINKS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-[15px] font-medium",
                    active
                      ? "bg-qora-soft text-qora-strong"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-medium text-foreground hover:bg-muted"
            >
              GitHub
              <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </a>
          </nav>

          <div className="mt-auto border-t border-border p-4">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className={qoraButtonClass({ size: "md", className: "w-full" })}
            >
              Open Studio
            </Link>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Runs in your browser · No account needed
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
