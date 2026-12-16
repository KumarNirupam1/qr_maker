import { LazyMiniWorkbench } from "@/components/landing/lazy-mini-workbench";

export function MiniGenerator() {
  return (
    <section
      id="try"
      className="scroll-mt-20 border-y border-border/70 bg-card/40"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            Live mini studio
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            A real QR, before you commit to anything.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Type a link, pick a texture, and watch the same scan check the full
            studio uses run right here. No account. Nothing leaves your browser.
          </p>
        </div>

        <div className="mt-8">
          <LazyMiniWorkbench />
        </div>
      </div>
    </section>
  );
}
