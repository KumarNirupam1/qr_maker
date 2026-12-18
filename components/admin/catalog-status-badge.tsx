import { CATALOG_STATUS_LABELS, type CatalogStatus } from "@/lib/admin/catalog-schema";
import { cn } from "@/lib/utils";

const STATUS_CLASS: Record<CatalogStatus, string> = {
  draft: "border-amber-700/30 bg-amber-100 text-amber-950",
  published: "border-emerald-700/30 bg-emerald-100 text-emerald-950",
  archived: "border-border bg-muted text-muted-foreground",
};

export function CatalogStatusBadge({
  status,
  className,
}: {
  status: CatalogStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide uppercase",
        STATUS_CLASS[status],
        className,
      )}
    >
      {CATALOG_STATUS_LABELS[status]}
    </span>
  );
}
