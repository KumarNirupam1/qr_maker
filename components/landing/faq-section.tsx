"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getQrStudioFaq, type FaqItem } from "@/lib/faq";

const LANDING_FAQ_IDS = [
  "no-subscription",
  "free-vs-paid",
  "privacy",
  "scan-safety",
];

export function LandingFaq() {
  const items: readonly FaqItem[] = getQrStudioFaq().filter((item) =>
    LANDING_FAQ_IDS.includes(item.id),
  );

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-t border-border bg-background py-16 sm:py-20"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] lg:gap-16 lg:px-8">
        <div>
          <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            FAQ
          </p>
          <h2
            id="faq-heading"
            className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl"
          >
            Questions, answered.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Practical details before you design, download, or print. No
            subscriptions and no redirect servers.
          </p>
        </div>

        <Accordion className="rounded-xl border border-border bg-background px-4 sm:px-5">
          {items.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="border-border"
            >
              <AccordionTrigger className="py-4 text-left text-sm font-medium text-foreground hover:no-underline focus-visible:ring-ring/30">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
