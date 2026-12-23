import Link from "next/link";
import { ArrowUpRight, Check, QrCode, Sparkles } from "lucide-react";

import { QoraMark } from "@/components/brand/qora-logo";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { qoraButtonClass } from "@/components/ui/qora-button";

const CTA_POINTS = [
  "Free proof to try",
  "No account needed",
  "Pay once, keep forever",
];

export function FinalCta() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2.4rem] border border-white/20 bg-[linear-gradient(135deg,#1f0e54_0%,#4425d2_46%,#7a59ff_100%)] px-6 py-14 text-center text-white shadow-[0_46px_110px_-46px_rgba(54,34,143,0.8),inset_0_1px_0_rgba(255,255,255,0.22)] sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -left-24 size-96 rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.34),transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -bottom-32 size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(246,182,221,0.34),transparent_65%)]"
          />
          <BackgroundBeams id="cta" opacity={0.8} className="z-0" />
          <div
            aria-hidden="true"
            className="noise-overlay pointer-events-none absolute inset-0 opacity-60 mix-blend-soft-light"
          />

          <span className="pointer-events-none absolute top-7 left-7 hidden size-14 rotate-[-10deg] items-center justify-center rounded-[1.15rem] border border-white/25 bg-white/14 backdrop-blur-md sm:flex">
            <QoraMark size={40} className="shadow-none ring-0" />
          </span>
          <span className="pointer-events-none absolute top-9 right-9 hidden size-11 rotate-[9deg] items-center justify-center rounded-full bg-aurora-lime text-qora-deep shadow-[0_18px_36px_-16px_rgba(0,0,0,0.5)] sm:flex">
            <QrCode className="size-5" aria-hidden="true" />
          </span>
          <span className="pointer-events-none absolute right-[12%] bottom-10 hidden size-8 rotate-[-6deg] items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md lg:flex">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-aurora-lime" />
              Your next print run starts here
            </span>
            <h2 className="mt-5 font-display text-[clamp(2.6rem,6.4vw,4.8rem)] leading-[0.94] font-semibold tracking-[-0.055em] text-balance text-white">
              Ready to make
              <span className="block bg-gradient-to-r from-white via-[#eadfff] to-[#f7c0e6] bg-clip-text text-transparent">
                your mark?
              </span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Design a QR code you are proud to print. Scan-check it in seconds,
              then download a free proof or take home the clean, print-ready
              files.
            </p>

            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/create"
                className={qoraButtonClass({
                  variant: "light",
                  size: "lg",
                  className:
                    "w-full text-qora-strong shadow-[0_20px_44px_-20px_rgba(0,0,0,0.55)] sm:w-auto",
                })}
              >
                Open Studio
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors duration-200 outline-none hover:bg-white/18 focus-visible:ring-3 focus-visible:ring-white/50 sm:h-13 sm:w-auto sm:px-7"
              >
                See pricing
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/70">
              {CTA_POINTS.map((point) => (
                <li key={point} className="inline-flex items-center gap-1.5">
                  <Check
                    className="size-3.5 text-aurora-lime"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
