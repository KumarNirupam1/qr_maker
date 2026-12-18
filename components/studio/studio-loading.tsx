export function StudioLoading({ label = "Loading studio…" }: { label?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      role="status"
      className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start"
    >
      <div className="grid gap-6">
        <div className="min-h-[220px] rounded-2xl border border-border bg-card p-6">
          <div className="h-4 w-24 rounded-full bg-muted motion-safe:animate-pulse" />
          <div className="mt-4 h-10 w-full rounded-lg bg-muted/70 motion-safe:animate-pulse" />
          <div className="mt-3 h-10 w-full rounded-lg bg-muted/70 motion-safe:animate-pulse" />
        </div>
        <div className="min-h-[260px] rounded-2xl border border-border bg-card p-6">
          <div className="h-4 w-16 rounded-full bg-muted motion-safe:animate-pulse" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="h-12 rounded-lg bg-muted/70 motion-safe:animate-pulse" />
            <div className="h-12 rounded-lg bg-muted/70 motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
      <div className="min-h-[420px] rounded-2xl border border-border bg-card p-6">
        <div className="h-4 w-20 rounded-full bg-muted motion-safe:animate-pulse" />
        <div className="mt-4 aspect-square w-full rounded-xl bg-muted/60 motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
