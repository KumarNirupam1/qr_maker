export function StudioLoading({ label = "Loading studio…" }: { label?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      role="status"
      className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start xl:gap-6"
    >
      <div className="grid gap-4 sm:gap-5">
        <div className="min-h-[240px] rounded-[1.75rem] border border-white/80 bg-white/60 p-5 shadow-[0_24px_60px_-42px_rgba(48,22,120,0.45)] backdrop-blur-xl sm:p-6">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-full bg-qora-soft motion-safe:animate-pulse" />
            <div className="h-5 w-24 rounded-full bg-muted motion-safe:animate-pulse" />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {[52, 44, 60, 48, 56, 40].map((width) => (
              <div
                key={width}
                className="h-8 rounded-xl bg-muted/70 motion-safe:animate-pulse"
                style={{ width: `${width}px` }}
              />
            ))}
          </div>
          <div className="mt-3 h-10 w-full rounded-xl bg-muted/70 motion-safe:animate-pulse" />
        </div>
        <div className="min-h-[300px] rounded-[1.75rem] border border-white/80 bg-white/60 p-5 shadow-[0_24px_60px_-42px_rgba(48,22,120,0.45)] backdrop-blur-xl sm:p-6">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-full bg-qora-soft motion-safe:animate-pulse" />
            <div className="h-5 w-20 rounded-full bg-muted motion-safe:animate-pulse" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-14 rounded-2xl bg-muted/65 motion-safe:animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
      <div className="min-h-[480px] rounded-[2rem] border border-white/80 bg-white/60 p-5 shadow-[0_24px_60px_-42px_rgba(48,22,120,0.45)] backdrop-blur-xl sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-2.5 w-16 rounded-full bg-qora-soft motion-safe:animate-pulse" />
            <div className="mt-3 h-6 w-24 rounded-full bg-muted motion-safe:animate-pulse" />
          </div>
          <div className="h-6 w-14 rounded-full bg-muted/70 motion-safe:animate-pulse" />
        </div>
        <div className="mt-5 aspect-square w-full rounded-[1.75rem] bg-muted/50 motion-safe:animate-pulse" />
        <div className="mt-4 h-14 w-full rounded-2xl bg-muted/60 motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
