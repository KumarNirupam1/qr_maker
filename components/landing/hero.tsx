import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { QoraMark } from "@/components/brand/qora-logo";
import { HeroSceneLoader } from "@/components/landing/hero-scene-loader";
import { MotionReveal } from "@/components/motion-reveal";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { qoraButtonClass } from "@/components/ui/qora-button";

const HERO_POINTS = ["Free proof to try", "No account", "ECC level H"];

const TRUST_STATS = [
  {
    value: "0",
    label: "bytes uploaded",
    detail: "Links, logos and renders stay on your device",
  },
  {
    value: "4×",
    label: "decode passes",
    detail: "Full, 50%, 25% and 1px blur — every design",
  },
  {
    value: "H",
    label: "error correction",
    detail: "Up to 30% recovery built into every code",
  },
  {
    value: "$0",
    label: "to start",
    detail: "Design and download a free proof before paying",
  },
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-28 sm:pt-32 lg:pt-36">
      <div
        aria-hidden="true"
        className="aurora-stage absolute inset-x-0 top-0 -z-10 h-[780px] opacity-90 [mask-image:linear-gradient(to_bottom,black_58%,transparent_100%)]"
      />
      <BackgroundBeams
        id="hero"
        opacity={0.55}
        className="-z-10 top-0 h-[640px]"
      />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-qora-strong sm:text-xs">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-qora/40 motion-reduce:hidden" />
              <span className="relative size-2 rounded-full bg-qora" />
            </span>
            Meet Qora — design-verified QR codes
            <Sparkles className="size-3.5 text-qora" aria-hidden="true" />
          </div>

          <h1 className="mt-6 font-display text-[clamp(3.15rem,9.4vw,6.9rem)] leading-[0.9] font-semibold tracking-[-0.065em] text-balance text-ink">
            QR codes worth
            <span className="relative mt-0.5 block pb-2">
              <span className="text-gradient">scanning.</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 420 24"
                fill="none"
                className="pointer-events-none absolute -bottom-1 left-1/2 h-4 w-[min(76%,22rem)] -translate-x-1/2 sm:h-5"
              >
                <defs>
                  <linearGradient id="hero-underline" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="#6d4aff" stopOpacity="0" />
                    <stop offset="0.22" stopColor="#6d4aff" />
                    <stop offset="0.62" stopColor="#b17fff" />
                    <stop offset="0.86" stopColor="#f08ccb" />
                    <stop offset="1" stopColor="#f08ccb" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M8 15C92 5 178 4 246 10C308 15 364 17 412 9"
                  stroke="url(#hero-underline)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            A QR code that looks like your brand — not a sticker afterthought.
            Style it in seconds, scan-test it four ways in your browser, and
            print it with confidence.
          </p>

          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/create"
              className={qoraButtonClass({
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              Create your QR
              <ArrowUpRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="#styles"
              className={qoraButtonClass({
                variant: "secondary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              Explore styles
              <ArrowDown
                className="size-4 transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground sm:text-[0.8rem]">
            {HERO_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <span className="flex size-4 items-center justify-center rounded-full bg-qora-soft text-qora-strong">
                  <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto mt-8 h-[340px] w-full max-w-5xl sm:mt-6 sm:h-[460px] lg:h-[550px]">
          <HeroSceneLoader />

          <MotionReveal
            delay={0.15}
            className="glass absolute top-5 left-0 hidden items-center gap-3 rounded-2xl px-3.5 py-3 md:flex lg:left-4"
          >
            <span
              aria-hidden="true"
              className="size-8 rounded-xl bg-[linear-gradient(135deg,#4c1d95,#7c3aed_55%,#c4a7ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
            />
            <span className="flex flex-col">
              <span className="text-[11px] leading-none font-medium text-muted-foreground">
                Live specimen
              </span>
              <span className="mt-1 text-sm leading-none font-semibold tracking-[-0.02em] text-ink">
                Violet Bloom
              </span>
            </span>
          </MotionReveal>

          <MotionReveal
            delay={0.25}
            className="glass absolute top-8 right-0 hidden items-center gap-3 rounded-2xl px-3.5 py-3 md:flex lg:right-4"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-success/10 text-success">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-[11px] leading-none font-medium text-muted-foreground">
                ScanCheck
              </span>
              <span className="mt-1 text-sm leading-none font-semibold tracking-[-0.02em] text-ink">
                Passed <span className="text-success">4 / 4</span>
              </span>
            </span>
          </MotionReveal>

          <MotionReveal
            delay={0.35}
            className="glass absolute bottom-12 left-8 hidden items-center gap-3 rounded-2xl px-3.5 py-3 lg:flex"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-qora-soft text-qora-strong">
              <ScanLine className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-[11px] leading-none font-medium text-muted-foreground">
                Matrix
              </span>
              <span className="mt-1 text-sm leading-none font-semibold tracking-[-0.02em] text-ink">
                ECC level H
              </span>
            </span>
          </MotionReveal>

          <MotionReveal
            delay={0.45}
            className="glass absolute right-8 bottom-14 hidden items-center gap-3 rounded-2xl px-3.5 py-3 lg:flex"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef8ff] text-[#1f5fff]">
              <LockKeyhole className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-[11px] leading-none font-medium text-muted-foreground">
                Privacy
              </span>
              <span className="mt-1 text-sm leading-none font-semibold tracking-[-0.02em] text-ink">
                0 bytes uploaded
              </span>
            </span>
          </MotionReveal>

          <span className="absolute top-[36%] left-[7%] hidden size-14 rotate-[-9deg] items-center justify-center rounded-[1.15rem] border border-white/80 bg-white/80 shadow-[0_20px_40px_-20px_rgba(54,34,143,0.5)] backdrop-blur-md xl:flex">
            <QoraMark size={40} className="shadow-none ring-0" />
          </span>
          <span className="absolute top-[28%] right-[10%] hidden size-11 rotate-[8deg] items-center justify-center rounded-full bg-aurora-lime text-qora-deep shadow-[0_18px_36px_-16px_rgba(54,34,143,0.45)] xl:flex">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
        </div>

        <MotionReveal
          delay={0.1}
          className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-white/75 bg-white/60 shadow-[0_28px_70px_-46px_rgba(54,34,143,0.4)] backdrop-blur-xl sm:mt-10 sm:grid-cols-4"
        >
          {TRUST_STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 bg-white/40 px-5 py-5 sm:px-6 sm:py-6"
            >
              <p className="font-display text-3xl leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1.5 text-sm font-medium text-ink">{stat.label}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {stat.detail}
              </p>
            </div>
          ))}
        </MotionReveal>
      </div>
    </section>
  );
}
