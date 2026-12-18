"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Library, Plus, Search } from "lucide-react";

import { CatalogStatusBadge } from "@/components/admin/catalog-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CatalogKind, CatalogStatus } from "@/lib/admin/catalog-schema";
import { formatAdminTimestamp } from "@/lib/admin/presentation";

export interface CatalogListRow {
  id: string;
  title: string;
  slug: string;
  kind: CatalogKind;
  status: CatalogStatus;
  category: string;
  useCaseLabel: string | null;
  layoutLabel: string;
  updatedAt: string;
}

const KIND_LABELS: Record<CatalogKind, string> = {
  template: "Template",
  preset: "Preset",
  print_kit: "Print kit",
};

const KIND_FILTERS: { value: CatalogKind | "all"; label: string }[] = [
  { value: "all", label: "All kinds" },
  { value: "template", label: "Templates" },
  { value: "preset", label: "Presets" },
  { value: "print_kit", label: "Print kits" },
];

const STATUS_FILTERS: { value: CatalogStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

const SELECT_CLASS =
  "h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function CatalogTable({ entries }: { entries: CatalogListRow[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<CatalogKind | "all">("all");
  const [status, setStatus] = useState<CatalogStatus | "all">("all");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (kind !== "all" && entry.kind !== kind) {
        return false;
      }
      if (status !== "all" && entry.status !== status) {
        return false;
      }
      if (!deferredQuery) {
        return true;
      }
      return [
        entry.title,
        entry.slug,
        entry.category,
        entry.useCaseLabel ?? "",
        entry.layoutLabel,
        KIND_LABELS[entry.kind],
      ]
        .join(" ")
        .toLowerCase()
        .includes(deferredQuery);
    });
  }, [deferredQuery, entries, kind, status]);

  const hasFilters = Boolean(query || kind !== "all" || status !== "all");

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/70 p-4 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, slug, category, or use case"
            aria-label="Search catalog entries"
            className="h-10 pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={kind}
            onChange={(event) =>
              setKind(event.target.value as CatalogKind | "all")
            }
            aria-label="Filter by catalog kind"
            className={SELECT_CLASS}
          >
            {KIND_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as CatalogStatus | "all")
            }
            aria-label="Filter by catalog status"
            className={SELECT_CLASS}
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setQuery("");
                setKind("all");
                setStatus("all");
              }}
              className="h-10"
            >
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      <p className="text-xs text-muted-foreground" aria-live="polite">
        Showing {filtered.length} of {entries.length} catalog{" "}
        {entries.length === 1 ? "entry" : "entries"}.
      </p>

      {entries.length === 0 ? (
        <div className="grid justify-items-center gap-4 rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-muted">
            <Library className="size-5 text-muted-foreground" aria-hidden="true" />
          </span>
          <div>
            <p className="font-medium">No managed catalog entries yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
              Create a draft from a built-in template or build a custom entry.
              The public gallery continues to use the built-in catalog until an
              entry is published.
            </p>
          </div>
          <Link
            href="/admin/catalog/new"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Plus className="size-4" aria-hidden="true" />
            New catalog entry
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
          No catalog entries match these filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entry</TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>Use case / category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="max-w-[280px] whitespace-normal">
                    <Link
                      href={`/admin/catalog/${entry.id}`}
                      className="font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {entry.title}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                      {entry.slug}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {KIND_LABELS[entry.kind]}
                  </TableCell>
                  <TableCell className="max-w-[220px] whitespace-normal">
                    <p className="text-sm">{entry.useCaseLabel ?? "General"}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {entry.category} · {entry.layoutLabel}
                    </p>
                  </TableCell>
                  <TableCell>
                    <CatalogStatusBadge status={entry.status} />
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-muted-foreground">
                    {formatAdminTimestamp(entry.updatedAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/admin/catalog/${entry.id}`}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-border px-3 text-xs font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      Edit
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
