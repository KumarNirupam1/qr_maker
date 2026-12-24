import { LazyMiniWorkbench } from "@/components/landing/lazy-mini-workbench";

export function MiniGenerator() {
  return (
    <section
      id="try"
      className="relative scroll-mt-24 overflow-hidden py-20 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[34rem] w-[56rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(155,216,255,0.28),rgba(246,182,221,0.18)_42%,transparent_70%)] blur-2xl"
      />
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-qora-strong uppercase">
              Live mini studio
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-5xl">
              A real QR, before you
              <span className="text-gradient"> commit to anything.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Type a link, pick a shape, then click Check QR to run the same
              four-pass ScanCheck the full studio uses. No account. Nothing
              leaves your browser.
            </p>
          </div>
          <p className="hidden items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-xl lg:inline-flex">
            <span className="size-1.5 rounded-full bg-success" />
            Manual ScanCheck on demand
          </p>
        </div>

        <div className="mt-9">
          <LazyMiniWorkbench />
        </div>
      </div>
    </section>
  );
}
