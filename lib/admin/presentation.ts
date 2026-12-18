const ADMIN_ACTION_LABELS: Record<string, string> = {
  "admin.owner.provisioned": "Owner provisioned",
  "admin.owner.password_reset": "Owner password reset",
  "catalog.draft_created": "Catalog draft created",
  "catalog.draft_saved": "Catalog draft saved",
  "catalog.published": "Catalog entry published",
  "catalog.archived": "Catalog entry archived",
  "catalog.rolled_back": "Catalog version restored",
};

export function getAdminActionLabel(action: string): string {
  const known = ADMIN_ACTION_LABELS[action];
  if (known) {
    return known;
  }
  return action
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatAdminTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

export function formatAuditValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "—";
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "[structured]";
}

export function getAuditMetadataPreview(
  metadata: Record<string, unknown>,
): string {
  const title = formatAuditValue(metadata.title);
  if (title !== "—") {
    const parts = [title];
    const slug = formatAuditValue(metadata.slug);
    if (slug !== "—") {
      parts.push(slug);
    }
    const version = formatAuditValue(metadata.version);
    if (version !== "—") {
      parts.push(`v${version}`);
    }
    return parts.join(" · ");
  }
  const entries = Object.entries(metadata).slice(0, 3);
  if (entries.length === 0) {
    return "No additional details";
  }
  return entries
    .map(
      ([key, value]) =>
        `${key}: ${
          typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean"
            ? String(value)
            : "[structured]"
        }`,
    )
    .join(" · ");
}
