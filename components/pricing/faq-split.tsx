"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { QR_STUDIO_FAQ, type FaqItem } from "@/lib/faq";

interface FaqSplitProps {
  id?: string;
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  items?: readonly FaqItem[];
}

export function FaqSplit({
  id = "faq",
  eyebrow = "FAQ",
  heading = "Questions, answered.",
  subheading = "Practical details before you design, download, or print.",
  items = QR_STUDIO_FAQ,
}: FaqSplitProps) {
  return (
    <section
      id={id}
      className="relative scroll-mt-24 overflow-hidden border-t border-white/80 bg-white py-20 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-32 -z-0 size-96 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(155,216,255,0.22),transparent_66%)]"
      />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-16 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
            {heading}
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subheading}
          </p>
          <p className="mt-6 inline-flex max-w-xs items-start gap-2.5 rounded-2xl border border-qora/10 bg-qora-soft/55 p-4 text-xs leading-relaxed text-muted-foreground">
            <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-success" />
            Every answer here matches how the browser studio actually works —
            no fine print.
          </p>
        </div>

        <Accordion className="divide-y divide-hairline rounded-[1.8rem] border border-white/85 bg-white/70 px-5 shadow-[0_28px_66px_-48px_rgba(54,34,143,0.42),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl sm:px-7">
          {items.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="border-hairline py-1"
            >
              <AccordionTrigger className="py-5 text-left text-[15px] font-semibold tracking-[-0.015em] text-ink no-underline hover:text-qora-strong hover:no-underline">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
