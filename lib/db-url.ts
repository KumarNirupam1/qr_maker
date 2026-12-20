const LEGACY_VERIFY_FULL_MODES = new Set(["prefer", "require", "verify-ca"]);

export function normalizePostgresSslMode(databaseUrl: string): string {
  let url: URL;
  try {
    url = new URL(databaseUrl);
  } catch {
    return databaseUrl;
  }

  const sslMode = url.searchParams.get("sslmode")?.trim().toLowerCase();
  const libpqCompat = url.searchParams
    .get("uselibpqcompat")
    ?.trim()
    .toLowerCase();
  if (
    !sslMode ||
    !LEGACY_VERIFY_FULL_MODES.has(sslMode) ||
    libpqCompat === "true" ||
    libpqCompat === "1"
  ) {
    return databaseUrl;
  }

  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}
