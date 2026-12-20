import { describe, expect, it } from "vitest";

import { normalizePostgresSslMode } from "@/lib/db-url";

describe("PostgreSQL SSL mode normalization", () => {
  it("makes pg's legacy verify-full alias explicit", () => {
    for (const mode of ["prefer", "require", "verify-ca"]) {
      const normalized = normalizePostgresSslMode(
        `postgresql://user:pass@db.example/studio?sslmode=${mode}&channel_binding=require`,
      );
      const url = new URL(normalized);

      expect(url.searchParams.get("sslmode")).toBe("verify-full");
      expect(url.searchParams.get("channel_binding")).toBe("require");
      expect(url.host).toBe("db.example");
    }
  });

  it("handles uppercase modes and replaced multiple sslmode values", () => {
    const normalized = normalizePostgresSslMode(
      "postgresql://db.example/studio?sslmode=REQUIRE&sslmode=disable",
    );
    expect(new URL(normalized).searchParams.getAll("sslmode")).toEqual([
      "verify-full",
    ]);
  });

  it("preserves explicit verify-full, disable, and missing sslmode values", () => {
    const explicitVerify =
      "postgresql://db.example/studio?sslmode=verify-full";
    expect(normalizePostgresSslMode(explicitVerify)).toBe(explicitVerify);

    const disabled = "postgresql://db.example/studio?sslmode=disable";
    expect(normalizePostgresSslMode(disabled)).toBe(disabled);

    const missing = "postgresql://db.example/studio";
    expect(normalizePostgresSslMode(missing)).toBe(missing);
  });

  it("does not override explicit libpq-compatible semantics", () => {
    const libpqCompat =
      "postgresql://db.example/studio?sslmode=require&uselibpqcompat=true";
    expect(normalizePostgresSslMode(libpqCompat)).toBe(libpqCompat);

    const legacyCompat =
      "postgresql://db.example/studio?sslmode=require&uselibpqcompat=1";
    expect(normalizePostgresSslMode(legacyCompat)).toBe(legacyCompat);
  });

  it("returns invalid connection strings unchanged without throwing", () => {
    expect(normalizePostgresSslMode("not a connection string")).toBe(
      "not a connection string",
    );
  });
});
