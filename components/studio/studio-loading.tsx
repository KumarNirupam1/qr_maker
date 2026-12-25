export function StudioLoading({
  label = "Loading studio…",
}: {
  label?: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      role="status"
      className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start"
    >
      <div className="grid gap-4">
        <div className="rounded-xl border border-border bg-background p-5">
          <div className="h-4 w-24 rounded bg-muted motion-safe:animate-pulse" />
          <div className="mt-4 flex flex-wrap gap-2">
            {[52, 44, 60, 48, 56, 40].map((width) => (
              <div
                key={width}
                className="h-8 rounded-lg bg-muted motion-safe:animate-pulse"
                style={{ width: `${width}px` }}
              />
            ))}
          </div>
          <div className="mt-3 h-10 w-full rounded-lg bg-muted motion-safe:animate-pulse" />
        </div>
        <div className="min-h-[320px] rounded-xl border border-border bg-background p-5">
          <div className="flex items-center gap-3">
            <div className="size-7 rounded-full bg-muted motion-safe:animate-pulse" />
            <div className="h-4 w-24 rounded bg-muted motion-safe:animate-pulse" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-14 rounded-lg bg-muted motion-safe:animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
      <div className="min-h-[480px] rounded-xl border border-border bg-background p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-3 w-16 rounded bg-muted motion-safe:animate-pulse" />
            <div className="mt-2.5 h-6 w-24 rounded bg-muted motion-safe:animate-pulse" />
          </div>
          <div className="h-6 w-14 rounded-full bg-muted motion-safe:animate-pulse" />
        </div>
        <div className="mx-auto mt-5 aspect-square w-full max-w-md rounded-xl bg-muted motion-safe:animate-pulse" />
        <div className="mt-4 h-12 w-full rounded-lg bg-muted motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
