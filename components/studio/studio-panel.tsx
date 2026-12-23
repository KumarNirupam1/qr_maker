import { cn } from "@/lib/utils";

interface StudioPanelProps {
  step: string;
  title: string;
  description?: string;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function StudioPanel({
  step,
  title,
  description,
  headerAction,
  footer,
  children,
  className,
}: StudioPanelProps) {
  return (
    <section
      className={cn(
        "glass overflow-hidden rounded-[1.75rem] text-ink",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-qora-soft font-mono text-[10px] font-semibold tracking-[0.06em] text-qora-strong tabular-nums">
            {step}
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-xl leading-none font-semibold tracking-[-0.035em] text-ink">
              {title}
            </h2>
            {description ? (
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
      </header>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">{children}</div>
      {footer ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/70 bg-white/35 px-5 py-3.5 text-xs text-muted-foreground sm:px-6">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
