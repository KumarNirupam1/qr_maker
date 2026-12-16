import Link from "next/link";
import { ArrowRight, Link2, Palette, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Add your content",
    description:
      "A link, plain text, Wi-Fi, UPI, email, phone, or contact card. The QR is built at the highest error-correction level.",
    icon: Link2,
  },
  {
    number: "02",
    title: "Make it yours",
    description:
      "Pick a preset, then tune the texture, color, finder shapes, logo, frame, and label until it feels like your brand.",
    icon: Palette,
  },
  {
    number: "03",
    title: "Check, then print",
    description:
      "The browser runs four decode passes plus a contrast check. If it passes, download a crisp PNG or clean vector SVG.",
    icon: ShieldCheck,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-t border-border/70 bg-card/30"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Three steps. No account, no mystery.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Your content stays in your browser from the first keystroke to the
            final download.
          </p>
        </div>

        <div className="mt-9 grid gap-4 lg:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="relative flex flex-col gap-4 rounded-3xl border border-border bg-background/80 p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-foreground text-background">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                    Step {step.number}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-medium tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Start with your link
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
