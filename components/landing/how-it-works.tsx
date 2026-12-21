import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Link2,
  Palette,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { MotionReveal } from "@/components/motion-reveal";
import { qoraButtonClass } from "@/components/ui/qora-button";

const STEPS = [
  {
    number: "01",
    title: "Drop in your content",
    description:
      "A link, Wi-Fi login, UPI payment, email, phone or vCard. Qora builds the matrix at error correction level H automatically.",
    visual: (
      <div className="relative flex h-full flex-col justify-center gap-3 p-5 sm:p-6">
        <div className="flex items-center gap-2 rounded-full border border-white/90 bg-white/85 px-3.5 py-2.5 text-xs text-ink shadow-[0_14px_28px_-20px_rgba(54,34,143,0.4)] backdrop-blur-sm">
          <Link2 className="size-3.5 shrink-0 text-qora" aria-hidden="true" />
          <span className="truncate font-mono text-[11px]">
            https://cafe.example/menu
          </span>
          <span className="ml-auto size-1.5 shrink-0 rounded-full bg-success" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["URL", "Wi-Fi", "UPI", "vCard", "Email"].map((label, index) => (
            <span
              key={label}
              className={
                index === 0
                  ? "rounded-full bg-qora px-2.5 py-1 font-mono text-[9px] font-medium text-white shadow-sm"
                  : "rounded-full border border-white/80 bg-white/65 px-2.5 py-1 font-mono text-[9px] text-muted-foreground backdrop-blur-sm"
              }
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    ),
    visualClass:
      "bg-[linear-gradient(140deg,#ede7ff_0%,#f8f5ff_58%,#e8f2ff_100%)]",
  },
  {
    number: "02",
    title: "Make it unmistakably yours",
    description:
      "Start from a verified style, then tune shape, gradient, texture, logo and frame. Every control keeps scan safety in view.",
    visual: (
      <div className="relative flex h-full flex-col justify-center gap-3 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[-0.01em] text-ink">
            <Palette className="size-3.5 text-qora" aria-hidden="true" />
            Violet Bloom
          </span>
          <span className="rounded-full border border-white/80 bg-white/70 px-2.5 py-1 font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase backdrop-blur-sm">
            Rounded dots
          </span>
        </div>
        <div className="flex items-center gap-2">
          {[
            "#4c1d95",
            "#7c3aed",
            "#1d5fd6",
            "#c81e4a",
            "#166534",
          ].map((hex, index) => (
            <span
              key={hex}
              className="size-7 rounded-full border-2 border-white shadow-[0_8px_14px_-8px_rgba(22,20,31,0.35)]"
              style={{
                backgroundColor: hex,
                transform: `translateY(${index % 2 === 0 ? 0 : 1}px)`,
              }}
            />
          ))}
          <span className="ml-auto inline-flex size-7 items-center justify-center rounded-full bg-qora-soft text-qora-strong">
            <Sparkles className="size-3.5" aria-hidden="true" />
          </span>
        </div>
        <div className="flex items-center gap-2">
          {["Dot", "Rounded", "Finder: rounded", "Gradient"].map((label) => (
            <span
              key={label}
              className="hidden rounded-full border border-white/80 bg-white/75 px-2.5 py-1 text-[10px] text-muted-foreground first:inline-flex sm:last:inline-flex"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    ),
    visualClass:
      "bg-[linear-gradient(140deg,#fdebf6_0%,#f7f4ff_52%,#eef6ff_100%)]",
  },
  {
    number: "03",
    title: "Verify, then export",
    description:
      "Four jsQR decode passes plus contrast math run locally. Download a free proof, or unlock clean PNG, SVG and print-ready PDF.",
    visual: (
      <div className="relative flex h-full flex-col justify-center gap-2.5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-success/20 bg-white/85 px-3.5 py-2.5 shadow-[0_14px_28px_-20px_rgba(19,122,77,0.4)] backdrop-blur-sm">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-success uppercase">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            ScanCheck passed
          </span>
          <span className="font-mono text-[10px] font-semibold text-success tabular-nums">
            4 / 4
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1 font-mono text-[10px] text-muted-foreground">
          {["Full", "50%", "25%", "Blur"].map((test) => (
            <span key={test} className="inline-flex items-center gap-1">
              <CheckCircle2
                className="size-3 text-success"
                aria-hidden="true"
              />
              {test}
            </span>
          ))}
        </div>
      </div>
    ),
    visualClass:
      "bg-[linear-gradient(140deg,#e9f9f1_0%,#f5fbff_50%,#f1ecff_100%)]",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 border-t border-white/80 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaff_100%)] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
              How it works
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
              Three steps. No account,
              <span className="block text-muted-foreground">no mystery.</span>
            </h2>
          </div>
          <Link
            href="/create"
            className={qoraButtonClass({
              variant: "secondary",
              size: "md",
              className: "shrink-0 self-start sm:self-auto",
            })}
          >
            Start with your link
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <MotionReveal key={step.number} delay={index * 0.07} className="h-full">
              <article className="flex h-full flex-col rounded-[1.85rem] border border-white/85 bg-white/70 p-3 shadow-[0_28px_66px_-46px_rgba(54,34,143,0.45),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl">
                <div
                  className={`relative h-[190px] overflow-hidden rounded-[1.4rem] border border-white/80 ${step.visualClass}`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute -top-10 -right-8 size-32 rounded-full bg-white/55 blur-2xl"
                  />
                  {step.visual}
                </div>
                <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.035em] text-ink">
                      {step.title}
                    </h3>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-qora/12 bg-qora-soft font-mono text-[10px] font-semibold tracking-[0.08em] text-qora-strong tabular-nums">
                      {step.number}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </article>
            </MotionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
