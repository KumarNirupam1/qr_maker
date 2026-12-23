"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Sparkles } from "lucide-react";

import { LazyCatalogPreview } from "@/components/catalog/lazy-catalog-preview";
import { qoraButtonClass } from "@/components/ui/qora-button";
import type { CatalogCardModel } from "@/lib/catalog";
import { cn } from "@/lib/utils";

interface UseCaseShowcaseProps {
  templates: CatalogCardModel[];
}

export function UseCaseShowcase({ templates }: UseCaseShowcaseProps) {
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? "");
  const active =
    templates.find((item) => item.id === selectedId) ?? templates[0];

  if (!active) {
    return null;
  }

  return (
    <section
      id="use-cases"
      className="relative overflow-hidden py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-dot-soft opacity-35 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
      />
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
            Built for real print
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
            One studio for every surface.
            <span className="block text-gradient">
              Pre-filled for how people scan.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Pick a job, see actual renderer output, then open it in the Studio
            with layout, payload and label ready to go.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Choose a QR code use case"
          className="mx-auto mt-9 flex max-w-4xl flex-wrap justify-center gap-2"
        >
          {templates.map((item) => {
            const isActive = item.id === active.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-qora/40 sm:px-4 sm:text-[0.82rem]",
                  isActive
                    ? "border-transparent bg-ink text-white shadow-[0_14px_28px_-16px_rgba(22,20,31,0.7)]"
                    : "border-white/80 bg-white/65 text-muted-foreground shadow-sm backdrop-blur-md hover:border-qora/20 hover:bg-white hover:text-ink",
                )}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          className="glass mt-8 grid overflow-hidden rounded-[2.1rem] p-3 sm:p-4 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]"
        >
          <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-[1.6rem] p-8 sm:min-h-[400px] sm:p-12">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`bg-${active.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  backgroundColor: active.previewBackground,
                  backgroundImage:
                    "radial-gradient(circle, rgba(22,20,31,0.08) 0.8px, transparent 1.2px)",
                  backgroundSize: "20px 20px",
                }}
              />
            </AnimatePresence>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-12 size-52 rounded-full bg-white/55 blur-2xl"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex h-full w-full items-center justify-center"
              >
                <LazyCatalogPreview
                  settings={active.previewSettings}
                  ariaLabel={`${active.name} QR preview`}
                  className="max-h-[290px] max-w-[290px] drop-shadow-[0_26px_40px_rgba(22,20,31,0.16)]"
                />
              </motion.div>
            </AnimatePresence>

            <span className="glass absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9px] font-medium tracking-[0.12em] text-ink/70 uppercase">
              <span className="size-1.5 rounded-full bg-success" />
              Live render
            </span>
          </div>

          <div className="flex flex-col justify-between gap-6 p-5 pt-7 sm:p-8 lg:pl-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-qora-soft px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.1em] text-qora-strong uppercase">
                    <Sparkles className="size-3" aria-hidden="true" />
                    {active.badge}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                    {active.layoutLabel}
                  </span>
                  <span className="ml-auto rounded-full border border-hairline bg-white/70 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                    {active.payloadLabel}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-3xl leading-[1.04] font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
                  {active.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {active.description}
                </p>

                <ul className="mt-6 grid gap-2.5 text-sm text-ink/80">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-qora-soft text-qora-strong">
                      <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span>
                      Payload preset:{" "}
                      <strong className="font-semibold text-ink">
                        {active.payloadLabel}
                      </strong>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-qora-soft text-qora-strong">
                      <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span>{active.note}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-qora-soft text-qora-strong">
                      <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span>
                      4-module quiet zone &amp; error correction H locked in
                    </span>
                  </li>
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href={active.href} className={qoraButtonClass({ size: "md" })}>
                Open template in Studio
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={active.useCaseHref}
                className="rounded-sm text-sm font-medium text-qora-strong underline decoration-qora/25 underline-offset-4 transition-colors outline-none hover:text-qora-deep hover:decoration-qora/60 focus-visible:ring-3 focus-visible:ring-qora/45"
              >
                Print tips
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
