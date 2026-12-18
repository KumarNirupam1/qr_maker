import { Loader2, TriangleAlert } from "lucide-react";

export function AdminPageLoading({ label = "Loading admin data…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl border border-border bg-card/60 p-8 text-center"
    >
      <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function AdminDataError({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="grid gap-3 rounded-3xl border border-destructive/30 bg-destructive/5 p-6"
    >
      <p className="flex items-center gap-2 font-medium text-destructive">
        <TriangleAlert className="size-4" aria-hidden="true" />
        Admin data is temporarily unavailable
      </p>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Public QR creation and already-downloaded codes do not depend on this
        admin database connection.
      </p>
    </div>
  );
}

export function AdminEmptyState({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2 rounded-3xl border border-dashed border-border bg-card/50 p-8 text-center">
      <p className="font-medium">{title}</p>
      <div className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </div>
  );
}
