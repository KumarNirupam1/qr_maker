"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { QoraWordmark } from "@/components/brand/qora-logo";
import { qoraButtonClass } from "@/components/ui/qora-button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#styles", label: "Styles" },
  { href: "/create", label: "Studio" },
  { href: "/gallery", label: "Gallery" },
  { href: "/pricing", label: "Pricing" },
  { href: "/pricing#faq", label: "FAQ" },
];

const MOBILE_LINKS = NAV_LINKS;

function isRouteActive(pathname: string, href: string): boolean {
  if (href.startsWith("/#")) {
    return false;
  }
  const path = href.split("#")[0];
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === pathname;

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-5 sm:px-6">
        <div className="glass pointer-events-auto flex h-14 w-full max-w-[1120px] items-center justify-between gap-3 rounded-full pr-2 pl-3 sm:h-16 sm:pr-2.5 sm:pl-4">
          <Link
            href="/"
            aria-label="Qora home"
            className="shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-qora/45"
          >
            <QoraWordmark markSize={31} className="gap-2" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-[0.83rem] font-medium tracking-[-0.01em] transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-qora/40 lg:px-4",
                    active
                      ? "bg-qora-soft text-qora-strong"
                      : "text-muted-foreground hover:bg-white/75 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              href="/create"
              className={qoraButtonClass({
                size: "sm",
                className:
                  "hidden h-10 px-4.5 text-[0.82rem] sm:inline-flex sm:px-5",
              })}
            >
              Open Studio
              <ArrowUpRight
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>

            <button
              type="button"
              onClick={() => setOpenPath((current) => (current === pathname ? null : pathname))}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex size-10 items-center justify-center rounded-full border border-white/80 bg-white/60 text-ink transition-colors outline-none hover:bg-white focus-visible:ring-3 focus-visible:ring-qora/45 md:hidden"
            >
              {menuOpen ? (
                <X className="size-[18px]" aria-hidden="true" />
              ) : (
                <Menu className="size-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <div className="md:hidden">
            <motion.button
              type="button"
              aria-label="Close menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setOpenPath(null)}
              className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-sm"
            />
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-4 top-[4.75rem] z-50 overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/92 p-3 shadow-[0_32px_80px_-32px_rgba(54,34,143,0.45)] backdrop-blur-2xl"
            >
              <nav aria-label="Mobile navigation" className="grid gap-1">
                {MOBILE_LINKS.map((item) => {
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpenPath(null)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-2xl px-4 py-3 text-[0.95rem] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-qora/40",
                        active
                          ? "bg-qora-soft text-qora-strong"
                          : "text-ink hover:bg-canvas",
                      )}
                    >
                      {item.label}
                      <ArrowUpRight
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-2 border-t border-hairline p-2 pt-4">
                <Link
                  href="/create"
                  onClick={() => setOpenPath(null)}
                  className={qoraButtonClass({
                    size: "md",
                    className: "w-full",
                  })}
                >
                  Create your QR
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <p className="mt-3 text-center text-[11px] text-muted-foreground">
                  No account needed · Runs in your browser
                </p>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
