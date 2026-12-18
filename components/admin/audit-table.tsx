"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { FileClock, Search } from "lucide-react";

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
import {
  formatAdminTimestamp,
  getAdminActionLabel,
  getAuditMetadataPreview,
} from "@/lib/admin/presentation";

export interface AuditListRow {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

type ActionGroup = "all" | "catalog" | "owner";

const SELECT_CLASS =
  "h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function matchesGroup(action: string, group: ActionGroup): boolean {
  if (group === "all") return true;
  if (group === "catalog") return action.startsWith("catalog.");
  return action.startsWith("admin.");
}

export function AuditTable({ events }: { events: AuditListRow[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<ActionGroup>("all");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filtered = useMemo(() => {
    return events.filter((event) => {
      if (!matchesGroup(event.action, group)) {
        return false;
      }
      if (!deferredQuery) {
        return true;
      }
      return [
        event.actorEmail,
        event.action,
        getAdminActionLabel(event.action),
        event.entityType,
        event.entityId ?? "",
        JSON.stringify(event.metadata),
      ]
        .join(" ")
        .toLowerCase()
        .includes(deferredQuery);
    });
  }, [deferredQuery, events, group]);

  const hasFilters = Boolean(query || group !== "all");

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
            placeholder="Search action, actor, entity, or metadata"
            aria-label="Search audit events"
            className="h-10 pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={group}
            onChange={(event) => setGroup(event.target.value as ActionGroup)}
            aria-label="Filter audit events by category"
            className={SELECT_CLASS}
          >
            <option value="all">All events</option>
            <option value="catalog">Catalog changes</option>
            <option value="owner">Owner access changes</option>
          </select>
          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setQuery("");
                setGroup("all");
              }}
              className="h-10"
            >
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      <p className="text-xs text-muted-foreground" aria-live="polite">
        Showing {filtered.length} of {events.length} recorded{" "}
        {events.length === 1 ? "event" : "events"} (latest 250).
      </p>

      {events.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-3xl border border-dashed border-border bg-card/50 p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-muted">
            <FileClock className="size-5 text-muted-foreground" aria-hidden="true" />
          </span>
          <p className="font-medium">No audit events yet</p>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Provisioning, catalog saves, publishes, archives, rollbacks, and
            password resets will appear here. Audit rows are append-only and
            never include customer QR content.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
          No audit events match these filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Safe details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((event) => (
                <TableRow key={event.id} className="align-top">
                  <TableCell className="font-mono text-[11px] whitespace-nowrap text-muted-foreground">
                    {formatAdminTimestamp(event.createdAt)}
                  </TableCell>
                  <TableCell className="max-w-[220px] whitespace-normal">
                    <p className="text-sm font-medium">
                      {getAdminActionLabel(event.action)}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      {event.action}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs">
                    {event.actorEmail}
                  </TableCell>
                  <TableCell className="max-w-[180px] whitespace-normal">
                    <p className="font-mono text-[11px]">{event.entityType}</p>
                    {event.entityId ? (
                      <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
                        {event.entityId}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="min-w-[220px] max-w-[360px] whitespace-normal">
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {getAuditMetadataPreview(event.metadata)}
                    </p>
                    <details className="mt-1.5">
                      <summary className="cursor-pointer rounded-sm text-[11px] font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                        View metadata
                      </summary>
                      <pre className="mt-2 max-h-56 overflow-auto rounded-lg border border-border bg-muted/40 p-2 font-mono text-[10px] leading-relaxed whitespace-pre-wrap">
                        {JSON.stringify(event.metadata, null, 2)}
                      </pre>
                    </details>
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
