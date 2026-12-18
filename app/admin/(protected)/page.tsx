import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  Archive,
  ArrowRight,
  CheckCircle2,
  FilePenLine,
  Library,
  Plus,
  ShieldCheck,
} from "lucide-react";

import {
  AdminDataError,
  AdminPageLoading,
} from "@/components/admin/admin-page-states";
import { CatalogStatusBadge } from "@/components/admin/catalog-status-badge";
import {
  formatAdminTimestamp,
  getAdminActionLabel,
  getAuditMetadataPreview,
} from "@/lib/admin/presentation";
import { loadAdminOverviewData } from "@/lib/admin/page-data";

export const metadata: Metadata = {
  title: "Overview",
};

function OverviewCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  hint: string;
  icon: typeof Library;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {hint}
      </p>
    </div>
  );
}

async function OverviewContent() {
  const result = await loadAdminOverviewData();
  if (!result.ok) {
    return <AdminDataError message={result.message} />;
  }

  const { entries, recentEvents } = result.data;
  const published = entries.filter((entry) => entry.status === "published");
  const drafts = entries.filter((entry) => entry.status === "draft");
  const archived = entries.filter((entry) => entry.status === "archived");
  const recentlyUpdated = [...entries]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, 5);
  const publishedTemplates = published.filter(
    (entry) => entry.kind !== "preset",
  );

  return (
    <div className="grid gap-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            Owner console
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Overview
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Manage QR Studio-owned catalog metadata, previews, publish gates,
            versions, and audit history. Customer QR payloads and logos never
            enter this console.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/catalog"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Library className="size-4" aria-hidden="true" />
            Catalog
          </Link>
          <Link
            href="/admin/catalog/new"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Plus className="size-4" aria-hidden="true" />
            New entry
          </Link>
        </div>
      </div>

      <section
        aria-label="Catalog counts"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <OverviewCard
          label="Managed entries"
          value={entries.length}
          hint="All drafts, published entries, and archived records."
          icon={Library}
        />
        <OverviewCard
          label="Published"
          value={published.length}
          hint={`${publishedTemplates.length} public listing${
            publishedTemplates.length === 1 ? "" : "s"
          } / preset overrides served from snapshots.`}
          icon={CheckCircle2}
        />
        <OverviewCard
          label="Drafts"
          value={drafts.length}
          hint="Only visible in this console until ScanCheck passes and you publish."
          icon={FilePenLine}
        />
        <OverviewCard
          label="Archived"
          value={archived.length}
          hint="Hidden from public listings; downloaded static codes keep working."
          icon={Archive}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <section className="grid gap-4 rounded-3xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Catalog snapshot
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Recent catalog records. Open an entry to edit, scan-check,
                publish, archive, or restore a previous version.
              </p>
            </div>
            <Link
              href="/admin/catalog"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              View all
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentlyUpdated.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No managed catalog entries yet.{" "}
              <Link
                href="/admin/catalog/new"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Create the first draft
              </Link>
              .
            </div>
          ) : (
            <ul className="grid gap-2">
              {recentlyUpdated.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-col gap-2 rounded-2xl border border-border/80 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/catalog/${entry.id}`}
                      className="font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {entry.title}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                      {entry.slug} · {entry.kind} · updated{" "}
                      {formatAdminTimestamp(entry.updatedAt)}
                    </p>
                  </div>
                  <CatalogStatusBadge status={entry.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid content-start gap-6">
          <section className="grid gap-4 rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight">
                  Recent admin activity
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Append-only audit events with redacted metadata.
                </p>
              </div>
              <Link
                href="/admin/audit-log"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Audit log
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentEvents.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                No admin activity recorded yet.
              </p>
            ) : (
              <ul className="grid gap-3">
                {recentEvents.slice(0, 7).map((event) => (
                  <li
                    key={event.id}
                    className="border-b border-border/70 pb-3 text-xs leading-relaxed last:border-b-0 last:pb-0"
                  >
                    <p className="font-medium text-foreground">
                      {getAdminActionLabel(event.action)}
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      {event.actorEmail} ·{" "}
                      {formatAdminTimestamp(event.createdAt)}
                    </p>
                    <p className="mt-0.5 break-words text-muted-foreground">
                      {getAuditMetadataPreview(event.metadata)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-border bg-card/70 p-5 text-xs leading-relaxed text-muted-foreground">
            <p className="flex items-center gap-2 font-medium text-foreground">
              <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
              Privacy boundary
            </p>
            <p className="mt-2">
              This console stores QR Studio catalog metadata and owner audit
              events only. It has no customer accounts, QR payloads, uploaded
              logos, generated images, Wi-Fi credentials, or per-code scan
              history.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminPageLoading label="Loading owner overview…" />}>
      <OverviewContent />
    </Suspense>
  );
}
