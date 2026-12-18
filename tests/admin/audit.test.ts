import { describe, expect, it } from "vitest";

import {
  REDACTED_AUDIT_VALUE,
  sanitizeAuditMetadata,
} from "@/lib/admin/audit";

describe("admin audit metadata sanitization", () => {
  it("returns an empty object for missing metadata", () => {
    expect(sanitizeAuditMetadata(null)).toEqual({});
    expect(sanitizeAuditMetadata(undefined)).toEqual({});
  });

  it("redacts sensitive keys at every retained level", () => {
    const sanitized = sanitizeAuditMetadata({
      slug: "menu-tent",
      title: "Menu Tent",
      password: "never-store-this",
      accessToken: "token-value",
      logoDataUrl: "data:image/png;base64,abc",
      customerEmail: "guest@example.com",
      nested: {
        safe: "kept",
        wifiPassword: "secret",
        inner: { tooDeep: "redacted" },
      },
      items: [
        { label: "safe" },
        { apiKey: "abc", note: "shown" },
        "ok",
        "secret-payload",
      ],
    });

    expect(sanitized.slug).toBe("menu-tent");
    expect(sanitized.title).toBe("Menu Tent");
    expect(sanitized.password).toBe(REDACTED_AUDIT_VALUE);
    expect(sanitized.accessToken).toBe(REDACTED_AUDIT_VALUE);
    expect(sanitized.logoDataUrl).toBe(REDACTED_AUDIT_VALUE);
    expect(sanitized.customerEmail).toBe(REDACTED_AUDIT_VALUE);
    expect(sanitized.nested).toEqual({
      safe: "kept",
      wifiPassword: REDACTED_AUDIT_VALUE,
      inner: REDACTED_AUDIT_VALUE,
    });
    expect(sanitized.items).toEqual([
      REDACTED_AUDIT_VALUE,
      REDACTED_AUDIT_VALUE,
      "ok",
      "secret-payload",
    ]);
  });

  it("bounds string lengths, object keys, array entries, and numbers", () => {
    const long = "a".repeat(300);
    const manyKeys = Object.fromEntries(
      Array.from({ length: 25 }, (_, index) => [`key${index}`, index]),
    );
    const manyItems = Array.from({ length: 15 }, (_, index) => index);
    const sanitized = sanitizeAuditMetadata({
      long,
      nan: Number.NaN,
      infinity: Number.POSITIVE_INFINITY,
      missing: undefined,
      manyKeys,
      manyItems,
    });

    expect(sanitized.long).toBe(`${"a".repeat(240)}…`);
    expect((sanitized.long as string).length).toBe(241);
    expect(sanitized.nan).toBeNull();
    expect(sanitized.infinity).toBeNull();
    expect(sanitized.missing).toBeNull();
    expect(Object.keys(sanitized.manyKeys as Record<string, unknown>)).toHaveLength(
      20,
    );
    expect(sanitized.manyItems).toEqual(
      Array.from({ length: 10 }, (_, index) => index),
    );
  });

  it("caps the number of top-level keys", () => {
    const input = Object.fromEntries(
      Array.from({ length: 25 }, (_, index) => [`field${index}`, index]),
    );
    expect(Object.keys(sanitizeAuditMetadata(input))).toHaveLength(20);
  });
});
